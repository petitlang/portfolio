package fyi.petitlang.portfolio.bdd;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.ops.ContainerHealth;
import fyi.petitlang.portfolio.ops.NodeSignals;
import fyi.petitlang.portfolio.ops.NodeStatus;
import fyi.petitlang.portfolio.ops.OpsService;
import fyi.petitlang.portfolio.ops.ProbeOutcome;
import fyi.petitlang.portfolio.ops.StatusRules;
import fyi.petitlang.portfolio.ops.internal.StatusMonitor;
import fyi.petitlang.portfolio.support.FakeProber;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.net.URI;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.OptionalDouble;
import org.springframework.jdbc.core.JdbcTemplate;

/** Steps about the ops panel: status rules first, monitoring rounds later. */
public class OpsSteps {

    private boolean deployed;
    private boolean probed;
    private List<ProbeOutcome> probes = List.of();
    private boolean hasContainer;
    private Optional<ContainerHealth> container = Optional.empty();
    private OptionalDouble temperature = OptionalDouble.empty();
    private NodeStatus status;

    private final FakeProber prober;
    private final StatusMonitor monitor;
    private final OpsService ops;
    private final JdbcTemplate jdbc;

    public OpsSteps(FakeProber prober, StatusMonitor monitor, OpsService ops, JdbcTemplate jdbc) {
        this.prober = prober;
        this.monitor = monitor;
        this.ops = ops;
        this.jdbc = jdbc;
    }

    @Given("{string} answers {string} on its next {int} checks")
    public void answersOnItsNextChecks(String node, String answer, int times) {
        String url = jdbc.queryForObject("select public_url from ops_node where key = ?", String.class, node);
        prober.answer(URI.create(url), probe(answer), times);
    }

    @When("the monitor runs {int} rounds")
    public void theMonitorRunsRounds(int rounds) {
        for (int i = 0; i < rounds; i++) {
            monitor.runRound();
        }
    }

    @Then("the status of {string} is {string}")
    public void theStatusOfIs(String node, String expected) {
        assertThat(ops.currentStatuses().get(node).value()).isEqualTo(expected);
    }

    @Then("{string} has an open incident caused by {string}")
    public void hasAnOpenIncidentCausedBy(String node, String cause) {
        assertThat(jdbc.queryForList(
                "select cause from incident where node_key = ? and ended_at is null", String.class, node))
                .containsExactly(cause);
    }

    @Then("the last incident of {string} has ended")
    public void theLastIncidentHasEnded(String node) {
        assertThat(jdbc.queryForObject(
                "select ended_at is not null from incident where node_key = ? order by started_at desc limit 1",
                Boolean.class, node)).isTrue();
    }

    @Given("a node that is deployed and probed")
    public void deployedAndProbed() {
        deployed = true;
        probed = true;
    }

    @Given("a node that is deployed, unprobed")
    public void deployedUnprobed() {
        deployed = true;
        probed = false;
    }

    @Given("a node that is not deployed")
    public void notDeployed() {
        deployed = false;
        probed = false;
    }

    /** "ok 120ms, fail timeout, ...", newest first; empty means no probe yet. */
    @Given("its last probes were {string}")
    public void itsLastProbesWere(String probesText) {
        probes = probesText.isBlank() ? List.of() : Arrays.stream(probesText.split("\\s*,\\s*"))
                .map(OpsSteps::probe)
                .toList();
    }

    static ProbeOutcome probe(String text) {
        if (text.startsWith("ok ")) {
            long millis = Long.parseLong(text.substring(3).replace("ms", "").trim());
            return new ProbeOutcome(true, Duration.ofMillis(millis), 200, null);
        }
        return new ProbeOutcome(false, Duration.ofSeconds(5), null, text.substring("fail ".length()));
    }

    @Given("its container is {string}")
    public void itsContainerIs(String state) {
        hasContainer = !state.equals("none");
        container = switch (state) {
            case "none", "unavailable" -> Optional.empty();
            case "running" -> Optional.of(new ContainerHealth(true, false, false));
            case "stopped" -> Optional.of(new ContainerHealth(false, false, false));
            case "cpu hot" -> Optional.of(new ContainerHealth(true, true, false));
            case "memory high" -> Optional.of(new ContainerHealth(true, false, true));
            default -> throw new IllegalArgumentException("unknown container state " + state);
        };
    }

    @Given("the host is at {int} °C")
    public void theHostIsAt(int celsius) {
        temperature = OptionalDouble.of(celsius);
    }

    @When("its status is worked out")
    public void itsStatusIsWorkedOut() {
        status = StatusRules.evaluate(new NodeSignals(deployed, probed, probes, hasContainer, container, temperature));
    }

    @Then("its status is {string}")
    public void itsStatusIs(String expected) {
        assertThat(status.value()).isEqualTo(expected);
    }
}
