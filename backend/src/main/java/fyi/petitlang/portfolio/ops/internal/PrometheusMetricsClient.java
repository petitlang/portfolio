package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.ContainerHealth;
import fyi.petitlang.portfolio.ops.SeriesPoint;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;

/** Asks Prometheus (fed by cAdvisor and node_exporter) about containers and the host. */
public class PrometheusMetricsClient implements MetricsClient {

    private static final Logger log = LoggerFactory.getLogger(PrometheusMetricsClient.class);

    /** Seen by cAdvisor within the last minute. */
    static final String RUNNING = "time() - container_last_seen{name=\"%1$s\"} < 60";
    /** Above 80 % of the host's CPUs for every sample of the last 5 minutes. */
    static final String CPU_HOT = "min_over_time((sum(rate(container_cpu_usage_seconds_total{name=\"%1$s\"}[1m]))"
            + " / scalar(count(count by (cpu) (node_cpu_seconds_total{mode=\"idle\"}))))[5m:15s]) > 0.8";
    /** Above 90 % of the container's memory limit (containers without a limit never match). */
    static final String MEMORY_HIGH = "container_memory_working_set_bytes{name=\"%1$s\"}"
            + " / (container_spec_memory_limit_bytes{name=\"%1$s\"} > 0) > 0.9";
    static final String TEMPERATURE = "max(node_hwmon_temp_celsius)";
    /** cAdvisor answers Prometheus; without it, no container series means "unknown", not "stopped". */
    static final String CADVISOR_UP = "up{job=\"cadvisor\"} == 1";

    private final RestClient prometheus;

    public PrometheusMetricsClient(RestClient prometheus) {
        this.prometheus = prometheus;
    }

    @Override
    public Optional<ContainerHealth> container(String name) {
        try {
            if (!hasResult(CADVISOR_UP)) {
                return Optional.empty();
            }
            return Optional.of(new ContainerHealth(
                    hasResult(RUNNING.formatted(name)),
                    hasResult(CPU_HOT.formatted(name)),
                    hasResult(MEMORY_HIGH.formatted(name))));
        } catch (RuntimeException e) {
            log.debug("Prometheus unavailable for container metrics: {}", e.toString());
            return Optional.empty();
        }
    }

    @Override
    public OptionalDouble hostTemperatureCelsius() {
        try {
            JsonNode result = query(TEMPERATURE).path("data").path("result");
            return result.isEmpty()
                    ? OptionalDouble.empty()
                    : OptionalDouble.of(Double.parseDouble(result.get(0).path("value").get(1).asString()));
        } catch (RuntimeException e) {
            log.debug("Prometheus unavailable for the host temperature: {}", e.toString());
            return OptionalDouble.empty();
        }
    }

    @Override
    public Optional<List<SeriesPoint>> range(String promql, Instant from, Instant to, Duration step) {
        try {
            JsonNode body = prometheus.get()
                    .uri(b -> b.path("/api/v1/query_range")
                            .queryParam("query", "{query}")
                            .queryParam("start", from.getEpochSecond())
                            .queryParam("end", to.getEpochSecond())
                            .queryParam("step", step.toSeconds() + "s")
                            .build(promql))
                    .retrieve()
                    .body(JsonNode.class);
            JsonNode series = body.path("data").path("result");
            List<SeriesPoint> points = new ArrayList<>();
            if (!series.isEmpty()) {
                series.get(0).path("values").values().forEach(p -> points.add(new SeriesPoint(
                        Instant.ofEpochMilli(Math.round(p.get(0).asDouble() * 1000)),
                        Double.parseDouble(p.get(1).asString()))));
            }
            return Optional.of(points);
        } catch (RuntimeException e) {
            log.debug("Prometheus unavailable for a range query: {}", e.toString());
            return Optional.empty();
        }
    }

    private boolean hasResult(String promql) {
        return !query(promql).path("data").path("result").isEmpty();
    }

    private JsonNode query(String promql) {
        return prometheus.get()
                .uri(b -> b.path("/api/v1/query").queryParam("query", "{query}").build(promql))
                .retrieve()
                .body(JsonNode.class);
    }
}
