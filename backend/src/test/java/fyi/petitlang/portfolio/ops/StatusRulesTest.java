package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Duration;
import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;
import org.junit.jupiter.api.Test;

/** Boundaries and causes the Gherkin table leaves open. */
class StatusRulesTest {

    static ProbeOutcome ok(long millis) {
        return new ProbeOutcome(true, Duration.ofMillis(millis), 200, null);
    }

    static ProbeOutcome failed(String why) {
        return new ProbeOutcome(false, Duration.ofSeconds(5), null, why);
    }

    static NodeSignals probed(ProbeOutcome... newestFirst) {
        return new NodeSignals(true, true, List.of(newestFirst), false, Optional.empty(), OptionalDouble.empty());
    }

    static NodeSignals container(ContainerHealth health, double celsius) {
        return new NodeSignals(true, false, List.of(), true, Optional.of(health), OptionalDouble.of(celsius));
    }

    @Test
    void exactlyOneAndAHalfSecondsIsSlow() {
        assertThat(StatusRules.evaluate(probed(ok(1500), ok(90), ok(80)))).isEqualTo(NodeStatus.DEGRADED);
    }

    @Test
    void justUnderOneAndAHalfSecondsIsUp() {
        assertThat(StatusRules.evaluate(probed(ok(1499), ok(90), ok(80)))).isEqualTo(NodeStatus.UP);
    }

    @Test
    void aSingleFailedCheckAfterStartIsDegraded() {
        assertThat(StatusRules.evaluate(probed(failed("timeout")))).isEqualTo(NodeStatus.DEGRADED);
    }

    @Test
    void notDeployedWinsOverEverything() {
        var signals = new NodeSignals(false, true, List.of(failed("dns"), failed("dns"), failed("dns")),
                true, Optional.of(new ContainerHealth(false, true, true)), OptionalDouble.of(95));
        assertThat(StatusRules.evaluate(signals)).isEqualTo(NodeStatus.NOT_DEPLOYED);
    }

    @Test
    void threeFailuresNameTheLatestReason() {
        assertThat(StatusRules.cause(probed(failed("timeout"), failed("dns"), failed("dns"))))
                .isEqualTo("3 failed checks: timeout");
    }

    @Test
    void causesOfDownAndDegradedServices() {
        assertThat(StatusRules.cause(container(new ContainerHealth(false, false, false), 40))).isEqualTo("container stopped");
        assertThat(StatusRules.cause(probed(ok(1600), ok(90), ok(80)))).isEqualTo("slow response");
        assertThat(StatusRules.cause(probed(failed("timeout"), ok(90), ok(80)))).isEqualTo("intermittent failures");
        assertThat(StatusRules.cause(container(new ContainerHealth(true, true, false), 40))).isEqualTo("high CPU");
        assertThat(StatusRules.cause(container(new ContainerHealth(true, false, true), 40))).isEqualTo("high memory");
        assertThat(StatusRules.cause(container(new ContainerHealth(true, false, false), 85))).isEqualTo("host too hot");
    }

    @Test
    void aServiceAnswersWhenItsLatestCheckSucceeds() {
        assertThat(StatusRules.answering(probed(ok(100), failed("timeout"), failed("timeout")))).isTrue();
        assertThat(StatusRules.answering(probed(failed("timeout")))).isFalse();
        assertThat(StatusRules.answering(container(new ContainerHealth(true, false, false), 40))).isTrue();
        assertThat(StatusRules.answering(container(new ContainerHealth(false, false, false), 40))).isFalse();
    }

    @Test
    void healthyServicesHaveNoCause() {
        assertThat(StatusRules.cause(probed(ok(100), ok(90), ok(80)))).isEmpty();
    }
}
