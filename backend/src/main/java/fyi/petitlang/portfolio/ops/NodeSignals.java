package fyi.petitlang.portfolio.ops;

import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;

/**
 * Everything known about one service when its status is worked out.
 *
 * @param probed       the service has a public URL that is checked
 * @param lastProbes   newest first, at most 3
 * @param hasContainer the service runs in a container watched by Prometheus
 * @param container    empty when Prometheus could not be asked
 */
public record NodeSignals(
        boolean deployed,
        boolean probed,
        List<ProbeOutcome> lastProbes,
        boolean hasContainer,
        Optional<ContainerHealth> container,
        OptionalDouble hostTemperatureCelsius) {
}
