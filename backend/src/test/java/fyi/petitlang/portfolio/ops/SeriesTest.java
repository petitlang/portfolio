package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.support.FakeMetricsClient;
import fyi.petitlang.portfolio.support.MutableClock;
import fyi.petitlang.portfolio.support.TestDoubles;
import java.nio.charset.StandardCharsets;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** Metric series: latency from our own checks, CPU and memory from Prometheus. */
@SpringBootTest
@AutoConfigureMockMvc
@Import({TestcontainersConfiguration.class, TestDoubles.class})
@ActiveProfiles("test")
@Transactional
class SeriesTest {

    static final Instant NOW = MutableClock.START;

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired MutableClock clock;
    @Autowired FakeMetricsClient metrics;

    @BeforeEach
    void reset() {
        clock.set(NOW);
        metrics.reset();
    }

    void check(Instant at, boolean ok, int latencyMs) {
        jdbc.update("insert into probe_result (node_key, checked_at, ok, latency_ms) values ('agendax', ?, ?, ?)",
                Timestamp.from(at), ok, latencyMs);
    }

    MockHttpServletResponse series(String query) throws Exception {
        return mvc.perform(get("/api/v1/ops/nodes/" + query)).andReturn().getResponse();
    }

    @Test
    void latencyIsTheAverageOfGoodChecksPerMinute() throws Exception {
        Instant first = NOW.minus(Duration.ofMinutes(50));
        check(first, true, 100);
        check(first.plusSeconds(20), true, 200);
        check(first.plusSeconds(40), false, 5000);
        check(NOW.minus(Duration.ofMinutes(10)), true, 300);
        check(NOW.minus(Duration.ofHours(2)), true, 999);

        var response = series("agendax/series?metric=latency&range=1h");
        String body = response.getContentAsString(StandardCharsets.UTF_8);

        assertThat(response.getStatus()).isEqualTo(200);
        assertThat((String) JsonPath.read(body, "$.unit")).isEqualTo("ms");
        assertThat((List<String>) JsonPath.read(body, "$.points[*].t"))
                .containsExactly(first.toString(), NOW.minus(Duration.ofMinutes(10)).toString());
        assertThat((List<Double>) JsonPath.read(body, "$.points[*].v")).containsExactly(150.0, 300.0);
    }

    @Test
    void cpuComesFromPrometheusForAContainer() throws Exception {
        metrics.setSeries(List.of(new SeriesPoint(NOW.minusSeconds(60), 12.5)));

        var response = series("api/series?metric=cpu&range=24h");

        assertThat(response.getStatus()).isEqualTo(200);
        String body = response.getContentAsString(StandardCharsets.UTF_8);
        assertThat((String) JsonPath.read(body, "$.unit")).isEqualTo("%");
        assertThat((List<Double>) JsonPath.read(body, "$.points[*].v")).containsExactly(12.5);
    }

    @Test
    void aServiceWithoutContainerHasNoCpuSeries() throws Exception {
        assertThat(series("agendax/series?metric=cpu&range=24h").getStatus()).isEqualTo(404);
    }

    @Test
    void prometheusDownMeansTryLater() throws Exception {
        metrics.setAvailable(false);

        var response = series("api/series?metric=memory&range=7d");

        assertThat(response.getStatus()).isEqualTo(503);
        assertThat((String) JsonPath.read(response.getContentAsString(StandardCharsets.UTF_8), "$.detail"))
                .isEqualTo("metrics are unavailable right now");
    }

    @Test
    void unknownMetricsAndRangesAreRefused() throws Exception {
        assertThat(series("api/series?metric=disk&range=24h").getStatus()).isEqualTo(400);
        assertThat(series("api/series?metric=cpu&range=1y").getStatus()).isEqualTo(400);
    }
}
