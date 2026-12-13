package fyi.petitlang.portfolio.support;

import fyi.petitlang.portfolio.ops.ContainerHealth;
import fyi.petitlang.portfolio.ops.SeriesPoint;
import fyi.petitlang.portfolio.ops.internal.MetricsClient;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalDouble;
import java.util.concurrent.ConcurrentHashMap;

/** Prometheus as tests want it: every container running unless told otherwise. */
public class FakeMetricsClient implements MetricsClient {

    private final Map<String, ContainerHealth> containers = new ConcurrentHashMap<>();
    private volatile boolean available = true;
    private volatile double temperature = 45;
    private volatile List<SeriesPoint> series = List.of();

    public void reset() {
        containers.clear();
        available = true;
        temperature = 45;
        series = List.of();
    }

    public void setAvailable(boolean available) {
        this.available = available;
    }

    public void setContainer(String name, ContainerHealth health) {
        containers.put(name, health);
    }

    public void setSeries(List<SeriesPoint> points) {
        series = points;
    }

    @Override
    public Optional<ContainerHealth> container(String name) {
        return available ? Optional.of(containers.getOrDefault(name, new ContainerHealth(true, false, false)))
                : Optional.empty();
    }

    @Override
    public OptionalDouble hostTemperatureCelsius() {
        return available ? OptionalDouble.of(temperature) : OptionalDouble.empty();
    }

    @Override
    public Optional<List<SeriesPoint>> range(String promql, Instant from, Instant to, Duration step) {
        return available ? Optional.of(series) : Optional.empty();
    }
}
