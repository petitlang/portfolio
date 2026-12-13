package fyi.petitlang.portfolio.ops;

/**
 * What Prometheus says about a service's container.
 *
 * @param cpuHot     above 80 % CPU for 5 minutes
 * @param memoryHigh above 90 % of its memory limit
 */
public record ContainerHealth(boolean running, boolean cpuHot, boolean memoryHigh) {
}
