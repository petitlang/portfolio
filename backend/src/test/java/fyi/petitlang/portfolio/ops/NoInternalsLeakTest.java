package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.ops.internal.StatusMonitor;
import fyi.petitlang.portfolio.support.FakeProber;
import fyi.petitlang.portfolio.support.TestDoubles;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** No public response ever reveals how the home server is put together. */
@SpringBootTest
@AutoConfigureMockMvc
@Import({TestcontainersConfiguration.class, TestDoubles.class, NoInternalsLeakTest.Boom.class})
@ActiveProfiles("test")
@Transactional
class NoInternalsLeakTest {

    @RestController
    static class Boom {
        @GetMapping("/api/v1/boom")
        String boom() {
            throw new IllegalStateException("secret");
        }
    }

    static final List<String> FORBIDDEN = List.of(
            "portfolio-api", "portfolio-postgres", "portfolio-prometheus", "portfolio-node-exporter",
            "portfolio-cadvisor", "containerName", "container_name", "192.0.2.10", ":5432", ":8080", ":8081",
            "SPRING_", "Exception");
    static final Pattern PRIVATE_ADDRESS =
            Pattern.compile("\\b(10\\.\\d+|127\\.\\d+|192\\.168|172\\.(1[6-9]|2\\d|3[01]))\\.\\d+\\.\\d+\\b");

    @Autowired MockMvc mvc;
    @Autowired FakeProber prober;
    @Autowired StatusMonitor monitor;

    String body(String path) throws Exception {
        return mvc.perform(get(path)).andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
    }

    @Test
    void publicResponsesRevealNoInternals() throws Exception {
        prober.reset();
        prober.blowUp(URI.create("https://agendax-test.petitlang.fyi"),
                new IllegalStateException("connect to 192.0.2.10:5432 failed"));
        for (int i = 0; i < 3; i++) {
            monitor.runRound();
        }

        for (String lang : List.of("fr", "en", "zh")) {
            for (String path : List.of("/api/v1/profile", "/api/v1/projects", "/api/v1/projects/agendax",
                    "/api/v1/ops/topology", "/api/v1/ops/status", "/api/v1/ops/incidents", "/api/v1/ops/uptime",
                    "/api/v1/ops/nodes/agendax/series?metric=latency&range=1h")) {
                String url = path + (path.contains("?") ? "&" : "?") + "lang=" + lang;
                String body = body(url);
                assertThat(body).as(url).isNotBlank().doesNotContain(FORBIDDEN);
                assertThat(PRIVATE_ADDRESS.matcher(body).find()).as("private address in %s", url).isFalse();
            }
        }
        assertThat(body("/api/v1/ops/incidents")).contains("3 failed checks: network error");
    }

    @Test
    void anUnexpectedErrorSaysNothingAboutItsCause() throws Exception {
        var response = mvc.perform(get("/api/v1/boom")).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(500);
        assertThat(response.getContentAsString(StandardCharsets.UTF_8)).doesNotContain("secret", "IllegalState");
    }
}
