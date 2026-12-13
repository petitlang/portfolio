package fyi.petitlang.portfolio.security;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.micrometer.metrics.test.autoconfigure.AutoConfigureMetrics;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalManagementPort;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;

/** Prometheus scrapes the API's own metrics on the internal management port, without signing in. */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
@AutoConfigureMetrics // Spring Boot turns metrics export off in tests unless asked
class ManagementPortTest {

    @LocalManagementPort
    int managementPort;

    @Test
    void prometheusCanScrapeTheApi() {
        var response = RestClient.create("http://localhost:" + managementPort).get().uri("/actuator/prometheus")
                .exchange((req, res) -> res.getStatusCode().value() + " " + new String(res.getBody().readAllBytes()), true);
        assertThat(response).startsWith("200");
    }
}
