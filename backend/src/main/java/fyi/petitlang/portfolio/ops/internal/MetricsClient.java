package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.ContainerHealth;
import fyi.petitlang.portfolio.ops.SeriesPoint;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;

/** What the monitoring stack knows. Every method answers "empty" when it cannot be asked. */
public interface MetricsClient {

    Optional<ContainerHealth> container(String name);

    OptionalDouble hostTemperatureCelsius();

    /** Points of the first series of a range query; empty when Prometheus is unavailable. */
    Optional<List<SeriesPoint>> range(String promql, Instant from, Instant to, Duration step);
}
