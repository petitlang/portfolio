package fyi.petitlang.portfolio.ops;

import java.time.Duration;
import org.jspecify.annotations.Nullable;

/**
 * The rules behind each status light: up after 3 good, fast checks; down after
 * 3 failed checks in a row or when the container has stopped; degraded when
 * slow, unstable, or when the container or its machine is under strain.
 */
public final class StatusRules {

    static final Duration SLOW = Duration.ofMillis(1500);
    static final double TOO_HOT_CELSIUS = 80.0;
    static final int CHECKS = 3;

    private StatusRules() {
    }

    public static NodeStatus evaluate(NodeSignals s) {
        if (!s.deployed()) {
            return NodeStatus.NOT_DEPLOYED;
        }
        if (!s.probed() && !s.hasContainer()) {
            return NodeStatus.UNKNOWN;
        }
        if (failedThreeTimes(s) || containerStopped(s)) {
            return NodeStatus.DOWN;
        }
        if (degradedCause(s) != null) {
            return NodeStatus.DEGRADED;
        }
        if (allChecksGood(s) || (s.lastProbes().size() < CHECKS && containerRunning(s))) {
            return NodeStatus.UP;
        }
        return NodeStatus.UNKNOWN;
    }

    /** Why a service is down or degraded, for incidents; empty when it is neither. */
    public static String cause(NodeSignals s) {
        return switch (evaluate(s)) {
            case DOWN -> failedThreeTimes(s)
                    ? "3 failed checks: " + String.valueOf(s.lastProbes().getFirst().failure())
                    : "container stopped";
            case DEGRADED -> degradedCause(s);
            default -> "";
        };
    }

    /**
     * Whether the service answers again: its latest check succeeded, or, when it
     * is not checked, its container runs. An incident closes only then, so a
     * restarted monitor that has seen one failed check does not close it.
     */
    public static boolean answering(NodeSignals s) {
        if (s.probed()) {
            return !s.lastProbes().isEmpty() && s.lastProbes().getFirst().ok();
        }
        return containerRunning(s);
    }

    private static @Nullable String degradedCause(NodeSignals s) {
        if (!s.lastProbes().isEmpty() && s.lastProbes().getFirst().ok()
                && s.lastProbes().getFirst().latency().compareTo(SLOW) >= 0) {
            return "slow response";
        }
        if (s.lastProbes().stream().anyMatch(p -> !p.ok())) {
            return "intermittent failures";
        }
        var container = s.container();
        if (container.isPresent() && container.get().cpuHot()) {
            return "high CPU";
        }
        if (container.isPresent() && container.get().memoryHigh()) {
            return "high memory";
        }
        if (s.hasContainer() && s.hostTemperatureCelsius().isPresent()
                && s.hostTemperatureCelsius().getAsDouble() > TOO_HOT_CELSIUS) {
            return "host too hot";
        }
        return null;
    }

    private static boolean failedThreeTimes(NodeSignals s) {
        return s.lastProbes().size() >= CHECKS
                && s.lastProbes().stream().limit(CHECKS).noneMatch(ProbeOutcome::ok);
    }

    private static boolean allChecksGood(NodeSignals s) {
        return s.lastProbes().size() >= CHECKS && s.lastProbes().stream().limit(CHECKS).allMatch(ProbeOutcome::ok);
    }

    private static boolean containerStopped(NodeSignals s) {
        return s.hasContainer() && s.container().map(c -> !c.running()).orElse(false);
    }

    private static boolean containerRunning(NodeSignals s) {
        return s.hasContainer() && s.container().map(ContainerHealth::running).orElse(false);
    }
}
