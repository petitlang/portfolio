package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.ops.internal.StatusMonitor;
import fyi.petitlang.portfolio.shared.ContentChanged;
import fyi.petitlang.portfolio.support.FakeProber;
import fyi.petitlang.portfolio.support.TestDoubles;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.skyscreamer.jsonassert.JSONAssert;
import org.skyscreamer.jsonassert.JSONCompareMode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.modulith.test.AssertablePublishedEvents;
import org.springframework.modulith.test.PublishedEventsExtension;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/** The rules of topology edits, and that container names never leave the admin API. */
@SpringBootTest
@AutoConfigureMockMvc
@Import({TestcontainersConfiguration.class, TestDoubles.class})
@ActiveProfiles("test")
@Transactional
@WithMockUser(username = "admin", roles = "ADMIN")
@ExtendWith(PublishedEventsExtension.class)
class OpsAdminTest {

    static final String NODE = """
            {"id": "grafana", "sortOrder": 11, "label": {"fr": "Grafana", "en": "Grafana", "zh": "Grafana"},
             "sublabel": {"fr": "a", "en": "b", "zh": "c"}, "description": {"fr": "a", "en": "b", "zh": "c"},
             "kind": "monitoring", "publicUrl": null, "position": {"x": 1200, "y": 480},
             "containerName": "portfolio-grafana", "deployed": true}
            """;
    static final String EDGE = """
            {"id": "prom-grafana", "sortOrder": 10, "source": "prometheus", "target": "grafana",
             "label": {"fr": "a", "en": "b", "zh": "c"}}
            """;

    @Autowired MockMvc mvc;
    @Autowired FakeProber prober;
    @Autowired StatusMonitor monitor;

    MockHttpServletResponse call(MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.with(csrf())).andReturn().getResponse();
    }

    MockHttpServletResponse send(MockHttpServletRequestBuilder request, String json) throws Exception {
        return call(request.contentType(MediaType.APPLICATION_JSON).content(json));
    }

    static String body(MockHttpServletResponse response) throws Exception {
        return response.getContentAsString(StandardCharsets.UTF_8);
    }

    static long changes(AssertablePublishedEvents events) {
        return StreamSupport.stream(events.ofType(ContentChanged.class)
                .matching(e -> e.area().equals("ops")).spliterator(), false).count();
    }

    @Test
    void aNodeRoundTripsThroughPut() throws Exception {
        String before = body(call(get("/api/v1/admin/ops/nodes/api")));
        assertThat((String) JsonPath.read(before, "$.containerName")).isEqualTo("portfolio-api");
        assertThat(send(put("/api/v1/admin/ops/nodes/api"), before).getStatus()).isEqualTo(200);
        JSONAssert.assertEquals(before, body(call(get("/api/v1/admin/ops/nodes/api"))), JSONCompareMode.STRICT);
    }

    @Test
    void aLayoutWithAnUnknownServiceSavesNothing() throws Exception {
        var response = send(put("/api/v1/admin/ops/layout"),
                "{\"positions\": [{\"id\": \"api\", \"x\": 900, \"y\": 0}, {\"id\": \"nope\", \"x\": 1, \"y\": 1}]}");
        assertThat(response.getStatus()).isEqualTo(400);
        String api = body(call(get("/api/v1/admin/ops/nodes/api")));
        assertThat((Integer) JsonPath.read(api, "$.position.x")).isEqualTo(720);
    }

    @Test
    void aConnectionNeedsTwoKnownServices() throws Exception {
        String dangling = JsonPath.parse(EDGE).set("$.target", "nope").jsonString();
        assertThat(send(post("/api/v1/admin/ops/edges"), dangling).getStatus()).isEqualTo(400);
    }

    @Test
    void containerNamesNeverReachVisitors() throws Exception {
        String agendax = body(call(get("/api/v1/admin/ops/nodes/agendax")));
        String secret = JsonPath.parse(agendax).set("$.containerName", "agendax-secret-container").jsonString();
        assertThat(send(put("/api/v1/admin/ops/nodes/agendax"), secret).getStatus()).isEqualTo(200);
        prober.reset();
        monitor.runRound();

        for (String path : List.of("/api/v1/ops/topology?lang=en", "/api/v1/ops/status", "/api/v1/ops/incidents",
                "/api/v1/ops/uptime", "/api/v1/ops/nodes/agendax/series?metric=latency&range=1h")) {
            assertThat(body(mvc.perform(get(path)).andReturn().getResponse()))
                    .as(path).doesNotContain("agendax-secret-container", "containerName", "container_name");
        }
    }

    @Test
    void aServiceAProjectStillShowsCannotBeDeleted() throws Exception {
        assertThat(call(delete("/api/v1/admin/ops/edges/to-agendax")).getStatus()).isEqualTo(204);

        var response = call(delete("/api/v1/admin/ops/nodes/agendax"));

        assertThat(response.getStatus()).isEqualTo(409);
        assertThat(response.getContentType()).startsWith("application/problem+json");
        assertThat(body(response)).contains("still in use");
    }

    @Test
    void eachWritePublishesOneChange(AssertablePublishedEvents events) throws Exception {
        assertThat(send(post("/api/v1/admin/ops/nodes"), NODE).getStatus()).isEqualTo(201);
        assertThat(send(put("/api/v1/admin/ops/nodes/grafana"), NODE).getStatus()).isEqualTo(200);
        assertThat(send(post("/api/v1/admin/ops/edges"), EDGE).getStatus()).isEqualTo(201);
        assertThat(send(put("/api/v1/admin/ops/edges/prom-grafana"), EDGE).getStatus()).isEqualTo(200);
        assertThat(call(delete("/api/v1/admin/ops/edges/prom-grafana")).getStatus()).isEqualTo(204);
        assertThat(call(delete("/api/v1/admin/ops/nodes/grafana")).getStatus()).isEqualTo(204);
        assertThat(send(put("/api/v1/admin/ops/layout"),
                "{\"positions\": [{\"id\": \"api\", \"x\": 700, \"y\": 200}]}").getStatus()).isEqualTo(204);

        assertThat(changes(events)).isEqualTo(7);
    }
}
