package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.ContainerHealth;
import fyi.petitlang.portfolio.ops.NodeSignals;
import fyi.petitlang.portfolio.ops.NodeStatus;
import fyi.petitlang.portfolio.ops.ProbeOutcome;
import fyi.petitlang.portfolio.ops.StatusRules;
import java.net.URI;
import java.time.Clock;
import java.time.Instant;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.TimeoutException;
import java.util.concurrent.atomic.AtomicReference;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

/**
 * One monitoring round: check every deployed node's public URL and ask
 * Prometheus about every container, all at once on virtual threads and within
 * the check timeout; record the results, apply the status rules, track
 * incidents, then publish the new snapshot.
 */
@Component
public class StatusMonitor {

    private static final int REMEMBERED = 3;

    private final OpsNodeRepository nodes;
    private final ProbeResultRepository results;
    private final Prober prober;
    private final MetricsClient metrics;
    private final IncidentTracker incidents;
    private final Clock clock;
    private final OpsProperties properties;

    /** The last checks of each node, newest first. */
    private final Map<String, List<ProbeOutcome>> recent = new ConcurrentHashMap<>();
    private final AtomicReference<StatusSnapshot> snapshot;

    public StatusMonitor(OpsNodeRepository nodes, ProbeResultRepository results, Prober prober, MetricsClient metrics,
                         IncidentTracker incidents, Clock clock, OpsProperties properties) {
        this.nodes = nodes;
        this.results = results;
        this.prober = prober;
        this.metrics = metrics;
        this.incidents = incidents;
        this.clock = clock;
        this.properties = properties;
        this.snapshot = new AtomicReference<>(new StatusSnapshot(clock.instant(), Map.of()));
    }

    public StatusSnapshot snapshot() {
        return snapshot.get();
    }

    public void runRound() {
        Instant at = clock.instant();
        List<OpsNodeEntity> all = nodes.findAllByOrderBySortOrderAsc();
        Map<String, ProbeOutcome> checks = new LinkedHashMap<>();
        Map<String, Optional<ContainerHealth>> containers = new HashMap<>();
        OptionalDouble temperature = gather(all, checks, containers);

        results.saveAll(checks.entrySet().stream()
                .map(e -> new ProbeResultEntity(e.getKey(), at, e.getValue()))
                .toList());
        checks.forEach((key, outcome) -> recent.merge(key, List.of(outcome), (older, latest) ->
                Stream.concat(latest.stream(), older.stream()).limit(REMEMBERED).toList()));

        Map<String, NodeStatus> statuses = new HashMap<>();
        for (OpsNodeEntity node : all) {
            boolean probed = node.deployed && node.publicUrl != null;
            if (!probed) {
                // Checks from before a pause or a new address say nothing about the service now.
                recent.remove(node.key);
            }
            var signals = new NodeSignals(
                    node.deployed,
                    probed,
                    probed ? recent.getOrDefault(node.key, List.of()) : List.of(),
                    node.containerName != null,
                    containers.getOrDefault(node.key, Optional.empty()),
                    temperature);
            NodeStatus status = StatusRules.evaluate(signals);
            statuses.put(node.key, status);
            boolean watched = node.deployed && (probed || node.containerName != null);
            if (watched) {
                incidents.record(node.key, status, StatusRules.answering(signals), StatusRules.cause(signals), at);
            } else {
                incidents.endIfOpen(node.key, at);
            }
        }
        snapshot.set(new StatusSnapshot(at, Map.copyOf(statuses)));
    }

    /** Deletes check results older than the retention period (30 days). */
    public void purge() {
        results.deleteOlderThan(clock.instant().minus(properties.retention()));
    }

    /** Runs every check and metrics query in parallel; whatever is late counts as failed or unknown. */
    private OptionalDouble gather(List<OpsNodeEntity> all, Map<String, ProbeOutcome> checks,
                                  Map<String, Optional<ContainerHealth>> containers) {
        ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor();
        try {
            Map<String, Future<ProbeOutcome>> pendingChecks = new LinkedHashMap<>();
            Map<String, Future<Optional<ContainerHealth>>> pendingContainers = new HashMap<>();
            for (OpsNodeEntity node : all) {
                if (!node.deployed) {
                    continue;
                }
                if (node.publicUrl != null) {
                    String url = node.publicUrl;
                    pendingChecks.put(node.key, pool.submit(() -> prober.probe(URI.create(url))));
                }
                if (node.containerName != null) {
                    String name = node.containerName;
                    pendingContainers.put(node.key, pool.submit(() -> metrics.container(name)));
                }
            }
            Future<OptionalDouble> temperature = pool.submit(metrics::hostTemperatureCelsius);

            long deadline = System.nanoTime() + properties.probeTimeout().plusMillis(500).toNanos();
            var late = new ProbeOutcome(false, properties.probeTimeout(), null, "timeout");
            var broken = new ProbeOutcome(false, properties.probeTimeout(), null, "network error");
            pendingChecks.forEach((key, f) -> checks.put(key, await(f, deadline, late, broken)));
            pendingContainers.forEach((key, f) -> containers.put(key, await(f, deadline, Optional.empty(), Optional.empty())));
            return await(temperature, deadline, OptionalDouble.empty(), OptionalDouble.empty());
        } finally {
            pool.shutdownNow();
        }
    }

    private static <T> T await(Future<T> future, long deadline, T ifLate, T ifFailed) {
        try {
            return future.get(Math.max(0, deadline - System.nanoTime()), TimeUnit.NANOSECONDS);
        } catch (TimeoutException e) {
            future.cancel(true);
            return ifLate;
        } catch (ExecutionException e) {
            return ifFailed;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return ifFailed;
        }
    }
}
