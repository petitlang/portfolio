package fyi.petitlang.portfolio.bdd;

import static org.awaitility.Awaitility.await;

import fyi.petitlang.portfolio.support.FakeMetricsClient;
import fyi.petitlang.portfolio.support.FakeProber;
import io.cucumber.java.After;
import io.cucumber.java.Before;
import java.time.Duration;
import org.flywaydb.core.Flyway;
import org.springframework.jdbc.core.JdbcTemplate;

/** Every scenario starts from the seeded database and well-behaved fakes. */
public class Hooks {

    private final Flyway flyway;
    private final FakeProber prober;
    private final FakeMetricsClient metrics;
    private final JdbcTemplate jdbc;

    public Hooks(Flyway flyway, FakeProber prober, FakeMetricsClient metrics, JdbcTemplate jdbc) {
        this.flyway = flyway;
        this.prober = prober;
        this.metrics = metrics;
        this.jdbc = jdbc;
    }

    @Before
    public void resetFakes() {
        prober.reset();
        metrics.reset();
    }

    /** Scenarios that change data put the seeded database back afterwards. */
    @After("@mutates")
    public void restoreDatabase() {
        // Saves reach the publisher on another thread: let it finish before its table goes away.
        await().atMost(Duration.ofSeconds(5)).until(() -> jdbc.queryForObject(
                "select count(*) from event_publication where completion_date is null", Integer.class) == 0);
        flyway.clean();
        flyway.migrate();
    }
}
