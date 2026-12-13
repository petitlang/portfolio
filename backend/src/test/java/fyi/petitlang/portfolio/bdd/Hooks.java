package fyi.petitlang.portfolio.bdd;

import fyi.petitlang.portfolio.support.FakeMetricsClient;
import fyi.petitlang.portfolio.support.FakeProber;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import org.flywaydb.core.Flyway;

/** Every scenario starts from the seeded database and well-behaved fakes. */
public class Hooks {

    private final Flyway flyway;
    private final FakeProber prober;
    private final FakeMetricsClient metrics;

    public Hooks(Flyway flyway, FakeProber prober, FakeMetricsClient metrics) {
        this.flyway = flyway;
        this.prober = prober;
        this.metrics = metrics;
    }

    @Before
    public void resetFakes() {
        prober.reset();
        metrics.reset();
    }

    /** Scenarios that change data put the seeded database back afterwards. */
    @After("@mutates")
    public void restoreDatabase() {
        flyway.clean();
        flyway.migrate();
    }
}
