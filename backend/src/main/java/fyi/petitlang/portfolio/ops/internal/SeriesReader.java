package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.Series;
import fyi.petitlang.portfolio.shared.NotFoundException;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

/** Metric series of one service: latency from our checks, CPU and memory from Prometheus. */
@Component
public class SeriesReader {

    private static final Map<String, Duration> RANGES =
            Map.of("1h", Duration.ofHours(1), "24h", Duration.ofHours(24), "7d", Duration.ofDays(7));
    private static final Map<String, Duration> STEPS =
            Map.of("1h", Duration.ofMinutes(1), "24h", Duration.ofMinutes(15), "7d", Duration.ofHours(2));

    static final String CPU = "100 * sum(rate(container_cpu_usage_seconds_total{name=\"%1$s\"}[5m]))"
            + " / scalar(count(count by (cpu) (node_cpu_seconds_total{mode=\"idle\"})))";
    static final String MEMORY = "100 * container_memory_working_set_bytes{name=\"%1$s\"}"
            + " / (container_spec_memory_limit_bytes{name=\"%1$s\"} > 0)";

    private final OpsNodeRepository nodes;
    private final OpsQueries queries;
    private final MetricsClient metrics;
    private final Clock clock;

    SeriesReader(OpsNodeRepository nodes, OpsQueries queries, MetricsClient metrics, Clock clock) {
        this.nodes = nodes;
        this.queries = queries;
        this.metrics = metrics;
        this.clock = clock;
    }

    public Series read(String nodeKey, String metric, String range) {
        Duration span = RANGES.get(range);
        if (span == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "range must be one of 1h, 24h, 7d");
        }
        if (!metric.equals("latency") && !metric.equals("cpu") && !metric.equals("memory")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "metric must be one of latency, cpu, memory");
        }
        OpsNodeEntity node = nodes.findById(nodeKey)
                .orElseThrow(() -> new NotFoundException("No service '" + nodeKey + "'"));
        Instant to = clock.instant();
        Instant from = to.minus(span);
        Duration step = STEPS.get(range);

        if (metric.equals("latency")) {
            if (node.publicUrl == null) {
                throw new NotFoundException("'" + nodeKey + "' is not checked over HTTP");
            }
            return new Series(nodeKey, metric, "ms", queries.latency(nodeKey, from, to, step));
        }
        if (node.containerName == null) {
            throw new NotFoundException("'" + nodeKey + "' has no container metrics");
        }
        String promql = (metric.equals("cpu") ? CPU : MEMORY).formatted(node.containerName);
        var points = metrics.range(promql, from, to, step).orElseThrow(() ->
                new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "metrics are unavailable right now"));
        return new Series(nodeKey, metric, "%", points);
    }
}
