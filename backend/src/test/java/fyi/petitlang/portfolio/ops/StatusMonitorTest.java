package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.ops.internal.IncidentTracker;
import fyi.petitlang.portfolio.ops.internal.MetricsClient;
import fyi.petitlang.portfolio.ops.internal.OpsNodeRepository;
import fyi.petitlang.portfolio.ops.internal.OpsProperties;
import fyi.petitlang.portfolio.ops.internal.ProbeResultRepository;
import fyi.petitlang.portfolio.ops.internal.StatusMonitor;
import fyi.petitlang.portfolio.support.FakeMetricsClient;
import fyi.petitlang.portfolio.support.FakeProber;
import fyi.petitlang.portfolio.support.MutableClock;
import fyi.petitlang.portfolio.support.TestDoubles;
import java.net.URI;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.transaction.annotation.Transactional;

/** Monitoring rounds against the seeded nodes, with fake checks, metrics and time. */
@SpringBootTest
@Import({TestcontainersConfiguration.class, TestDoubles.class})
@ActiveProfiles("test")
@Transactional
class StatusMonitorTest {

    static final URI AGENDAX = URI.create("https://agendax-test.petitlang.fyi");
    static final URI SITE = URI.create("https://petitlang.fyi");

    @Autowired FakeProber prober;
    @Autowired FakeMetricsClient metrics;
    @Autowired MutableClock clock;
    @Autowired JdbcTemplate jdbc;
    @Autowired OpsNodeRepository nodes;
    @Autowired ProbeResultRepository results;
    @Autowired MetricsClient metricsClient;
    @Autowired IncidentTracker incidents;
    @Autowired OpsProperties properties;
    @Autowired EntityManager entityManager;

    @BeforeEach
    void reset() {
        prober.reset();
        metrics.reset();
        clock.set(MutableClock.START);
    }

    /** A fresh monitor, as after an API restart. */
    StatusMonitor newMonitor() {
        return new StatusMonitor(nodes, results, prober, metricsClient, incidents, clock, properties);
    }

    /** Changes a node behind JPA's back, as the admin API would in its own transaction. */
    void changeNode(String sql) {
        jdbc.update(sql);
        entityManager.clear();
    }

    /** Counts rows with SQL, after writing out what JPA still holds in this test's transaction. */
    int count(String sql, Object... args) {
        entityManager.flush();
        return jdbc.queryForObject(sql, Integer.class, args);
    }

    @Test
    void aHangingServiceNeverHoldsUpTheOthers() {
        prober.delay(AGENDAX, Duration.ofSeconds(10));
        var monitor = newMonitor();

        long started = System.nanoTime();
        monitor.runRound();
        Duration took = Duration.ofNanos(System.nanoTime() - started);

        assertThat(took).isLessThan(Duration.ofSeconds(6));
        assertThat(count("select count(*) from probe_result where node_key = 'cloudflare' and ok")).isEqualTo(1);
        assertThat(count("select count(*) from probe_result where node_key = 'agendax' and not ok")).isEqualTo(1);
    }

    @Test
    void eachRoundRecordsOneResultPerCheckedService() {
        var monitor = newMonitor();
        monitor.runRound();
        monitor.runRound();

        // Only cloudflare, campusmart and agendax have a public URL in the seed.
        assertThat(count("select count(*) from probe_result")).isEqualTo(6);
        assertThat(count("select count(distinct node_key) from probe_result")).isEqualTo(3);
    }

    @Test
    void aRestartWhileAServiceIsDownOpensNoSecondIncident() {
        prober.answer(AGENDAX, StatusRulesTest.failed("timeout"), 6);
        var first = newMonitor();
        for (int i = 0; i < 3; i++) {
            first.runRound();
        }
        assertThat(count("select count(*) from incident where node_key = 'agendax' and ended_at is null")).isEqualTo(1);

        var afterRestart = newMonitor();
        for (int i = 0; i < 3; i++) {
            afterRestart.runRound();
        }
        assertThat(count("select count(*) from incident where node_key = 'agendax'")).isEqualTo(1);
    }

    @Test
    void anIncidentEndsWhenTheServiceIsNoLongerWatched() {
        prober.answer(AGENDAX, StatusRulesTest.failed("timeout"), 3);
        var monitor = newMonitor();
        for (int i = 0; i < 3; i++) {
            monitor.runRound();
        }
        changeNode("update ops_node set deployed = false where key = 'agendax'");

        monitor.runRound();

        assertThat(count("select count(*) from incident where node_key = 'agendax' and ended_at is null")).isZero();
    }

    @Test
    void checksFromBeforeAPauseDoNotCount() {
        prober.answer(AGENDAX, StatusRulesTest.failed("timeout"), 3);
        var monitor = newMonitor();
        for (int i = 0; i < 3; i++) {
            monitor.runRound();
        }
        changeNode("update ops_node set public_url = null where key = 'agendax'");
        monitor.runRound();
        changeNode("update ops_node set public_url = 'https://agendax-test.petitlang.fyi' where key = 'agendax'");

        monitor.runRound();

        assertThat(monitor.snapshot().statuses().get("agendax")).isEqualTo(NodeStatus.UNKNOWN);
    }

    @Test
    void purgeKeepsThirtyDaysOfResults() {
        Instant day0 = MutableClock.START;
        insertResult(day0);
        insertResult(day0.plus(Duration.ofDays(2)));
        clock.set(day0.plus(Duration.ofDays(31)));

        newMonitor().purge();

        assertThat(jdbc.queryForList("select checked_at from probe_result", Timestamp.class))
                .extracting(Timestamp::toInstant)
                .containsExactly(day0.plus(Duration.ofDays(2)));
    }

    @Test
    void goodChecksKeepAServiceUpWhenPrometheusIsUnreachable() {
        jdbc.update("update ops_node set container_name = 'agendax-app' where key = 'agendax'");
        metrics.setAvailable(false);
        var monitor = newMonitor();
        for (int i = 0; i < 3; i++) {
            monitor.runRound();
        }
        assertThat(monitor.snapshot().statuses().get("agendax")).isEqualTo(NodeStatus.UP);
    }

    @Test
    void containersAreJudgedByTheirMetrics() {
        metrics.setContainer("portfolio-postgres", new ContainerHealth(false, false, false));
        var monitor = newMonitor();
        monitor.runRound();
        assertThat(monitor.snapshot().statuses())
                .containsEntry("db", NodeStatus.DOWN)
                .containsEntry("api", NodeStatus.UP)
                .containsEntry("visitor", NodeStatus.UNKNOWN);
    }

    void insertResult(Instant at) {
        jdbc.update("insert into probe_result (node_key, checked_at, ok, latency_ms) values ('agendax', ?, true, 100)",
                Timestamp.from(at));
    }
}
