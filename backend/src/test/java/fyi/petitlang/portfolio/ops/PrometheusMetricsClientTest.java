package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withServerError;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

import fyi.petitlang.portfolio.ops.internal.PrometheusMetricsClient;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import org.hamcrest.Matchers;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.web.client.RequestMatcher;
import org.springframework.web.client.RestClient;
import org.springframework.web.util.UriComponentsBuilder;

/** The exact PromQL the status rules depend on, and how Prometheus answers are read. */
class PrometheusMetricsClientTest {

    static final String RUNNING = "time() - container_last_seen{name=\"portfolio-api\"} < 60";
    static final String CPU_HOT = "min_over_time((sum(rate(container_cpu_usage_seconds_total{name=\"portfolio-api\"}[1m]))"
            + " / scalar(count(count by (cpu) (node_cpu_seconds_total{mode=\"idle\"}))))[5m:15s]) > 0.8";
    static final String MEMORY_HIGH = "container_memory_working_set_bytes{name=\"portfolio-api\"}"
            + " / (container_spec_memory_limit_bytes{name=\"portfolio-api\"} > 0) > 0.9";
    static final String TEMPERATURE = "max(node_hwmon_temp_celsius)";
    static final String CADVISOR_UP = "up{job=\"cadvisor\"} == 1";

    final RestClient.Builder builder = RestClient.builder().baseUrl("http://prometheus.test");
    final MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
    final PrometheusMetricsClient client = new PrometheusMetricsClient(builder.build());

    static String vector(String... values) {
        var results = new StringBuilder();
        for (String v : values) {
            if (!results.isEmpty()) {
                results.append(',');
            }
            results.append("{\"metric\":{},\"value\":[1764583200.0,\"").append(v).append("\"]}");
        }
        return "{\"status\":\"success\",\"data\":{\"resultType\":\"vector\",\"result\":[" + results + "]}}";
    }

    static RequestMatcher query(String promql) {
        return request -> {
            String raw = UriComponentsBuilder.fromUri(request.getURI()).build(true).getQueryParams().getFirst("query");
            assertThat(URLDecoder.decode(raw, StandardCharsets.UTF_8)).isEqualTo(promql);
        };
    }

    void expect(String path, String promql, String body) {
        server.expect(requestTo(Matchers.startsWith("http://prometheus.test" + path)))
                .andExpect(query(promql))
                .andRespond(withSuccess(body, MediaType.APPLICATION_JSON));
    }

    @Test
    void aRunningContainerWithoutStrain() {
        expect("/api/v1/query", CADVISOR_UP, vector("1"));
        expect("/api/v1/query", RUNNING, vector("1"));
        expect("/api/v1/query", CPU_HOT, vector());
        expect("/api/v1/query", MEMORY_HIGH, vector());

        assertThat(client.container("portfolio-api")).contains(new ContainerHealth(true, false, false));
        server.verify();
    }

    @Test
    void whenCadvisorReportsNothingContainerMetricsAreUnavailable() {
        expect("/api/v1/query", CADVISOR_UP, vector());

        assertThat(client.container("portfolio-api")).isEmpty();
        server.verify();
    }

    @Test
    void noRecentSampleMeansNotRunning() {
        expect("/api/v1/query", CADVISOR_UP, vector("1"));
        expect("/api/v1/query", RUNNING, vector());
        expect("/api/v1/query", CPU_HOT, vector());
        expect("/api/v1/query", MEMORY_HIGH, vector("0.95"));

        assertThat(client.container("portfolio-api")).contains(new ContainerHealth(false, false, true));
    }

    @Test
    void aPrometheusErrorMeansMetricsAreUnavailable() {
        server.expect(requestTo(Matchers.startsWith("http://prometheus.test/api/v1/query")))
                .andRespond(withServerError());

        assertThat(client.container("portfolio-api")).isEmpty();
    }

    @Test
    void temperatureIsTheHottestSensor() {
        expect("/api/v1/query", TEMPERATURE, vector("63.5"));

        assertThat(client.hostTemperatureCelsius()).hasValue(63.5);
    }

    @Test
    void aRangeReadsThePointsOfTheFirstSeries() {
        String matrix = "{\"status\":\"success\",\"data\":{\"resultType\":\"matrix\",\"result\":[{\"metric\":{},"
                + "\"values\":[[1764583200,\"0.5\"],[1764583260,\"0.75\"]]}]}}";
        expect("/api/v1/query_range", "up", matrix);

        var points = client.range("up", Instant.ofEpochSecond(1764583200), Instant.ofEpochSecond(1764583260),
                Duration.ofMinutes(1));

        assertThat(points).hasValueSatisfying(list -> assertThat(list).containsExactly(
                new SeriesPoint(Instant.ofEpochSecond(1764583200), 0.5),
                new SeriesPoint(Instant.ofEpochSecond(1764583260), 0.75)));
    }

    @Test
    void anUnreachableRangeIsEmptyNotZero() {
        server.expect(requestTo(Matchers.startsWith("http://prometheus.test/api/v1/query_range")))
                .andRespond(withServerError());

        assertThat(client.range("up", Instant.EPOCH, Instant.EPOCH.plusSeconds(60), Duration.ofMinutes(1))).isEmpty();
    }
}
