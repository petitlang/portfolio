package fyi.petitlang.portfolio.project;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.shared.ContentChanged;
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
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.modulith.test.AssertablePublishedEvents;
import org.springframework.modulith.test.PublishedEventsExtension;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.transaction.annotation.Transactional;

/** The rules of project edits, and the content change each successful write announces. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
@Transactional
@WithMockUser(username = "admin", roles = "ADMIN")
@ExtendWith(PublishedEventsExtension.class)
class ProjectAdminTest {

    static final String METRIC = """
            {"sortOrder": 1, "label": {"fr": "a", "en": "b", "zh": "c"}, "value": {"fr": "1", "en": "1", "zh": "1"}}
            """;

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;

    MockHttpServletResponse call(MockHttpServletRequestBuilder request) throws Exception {
        return mvc.perform(request.with(csrf())).andReturn().getResponse();
    }

    MockHttpServletResponse send(MockHttpServletRequestBuilder request, String json) throws Exception {
        return call(request.contentType(MediaType.APPLICATION_JSON).content(json));
    }

    static String body(MockHttpServletResponse response) throws Exception {
        return response.getContentAsString(StandardCharsets.UTF_8);
    }

    String agendax() throws Exception {
        return body(call(get("/api/v1/admin/projects/agendax")));
    }

    static long changes(AssertablePublishedEvents events) {
        return StreamSupport.stream(events.ofType(ContentChanged.class)
                .matching(e -> e.area().equals("projects")).spliterator(), false).count();
    }

    @Test
    void aProjectRoundTripsThroughPut() throws Exception {
        String before = agendax();
        assertThat(send(put("/api/v1/admin/projects/agendax"), before).getStatus()).isEqualTo(200);
        JSONAssert.assertEquals(before, agendax(), JSONCompareMode.STRICT);
        assertThat((Boolean) JsonPath.read(before, "$.published")).isTrue();
        assertThat((String) JsonPath.read(before, "$.opsNodeId")).isEqualTo("agendax");
    }

    /** No seeded demo is behind a sign-in any more: these tests put AgendaX's there. */
    void putAgendaxOnRequest() {
        jdbc.update("update project set demo_access = 'on-request' where slug = 'agendax'");
    }

    @Test
    void aDemoBehindASignInKeepsItsAccessOnRequestThroughPut() throws Exception {
        putAgendaxOnRequest();
        String before = agendax();
        assertThat((String) JsonPath.read(before, "$.demoAccess")).isEqualTo("on-request");
        assertThat(send(put("/api/v1/admin/projects/agendax"), before).getStatus()).isEqualTo(200);
        assertThat((String) JsonPath.read(agendax(), "$.demoAccess")).isEqualTo("on-request");
    }

    /** An editor that does not know the field must not quietly open the demo to everyone. */
    @Test
    void aProjectSentWithoutItsDemoAccessIsRefused() throws Exception {
        putAgendaxOnRequest();
        String without = JsonPath.parse(agendax()).delete("$.demoAccess").jsonString();
        var response = send(put("/api/v1/admin/projects/agendax"), without);
        assertThat(response.getStatus()).isEqualTo(400);
        assertThat(body(response)).contains("demoAccess");
        assertThat((String) JsonPath.read(agendax(), "$.demoAccess")).isEqualTo("on-request");
    }

    @Test
    void theDatabaseOnlyKnowsPublicAndOnRequest() {
        assertThat(jdbc.queryForObject("select demo_access from project where slug = 'agendax'", String.class))
                .isEqualTo("public");
        assertThatThrownBy(() -> jdbc.update("update project set demo_access = 'invite-only' where slug = 'agendax'"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }

    /** An editor that does not know the field must not quietly erase the screenshots. */
    @Test
    void aProjectSentWithoutItsScreenshotsIsRefused() throws Exception {
        String without = JsonPath.parse(agendax()).delete("$.screenshots").jsonString();
        var response = send(put("/api/v1/admin/projects/agendax"), without);
        assertThat(response.getStatus()).isEqualTo(400);
        assertThat(body(response)).contains("screenshots");
        assertThat((List<?>) JsonPath.read(agendax(), "$.screenshots")).hasSize(4);
    }

    /** What an API from before V9 does when it creates a project, e.g. after a rollback. */
    @Test
    void aProjectStoredWithoutScreenshotsHasNone() throws Exception {
        jdbc.update("""
                insert into project (slug, sort_order, title, tagline, period, categories, tags, kind, featured,
                                     role, context, sections, team, confidential)
                select 'older', 99, title, tagline, period, categories, tags, kind, featured,
                       role, context, sections, team, confidential
                from project where slug = 'agendax'
                """);
        assertThat((List<?>) JsonPath.read(body(call(get("/api/v1/projects/older"))), "$.screenshots")).isEmpty();
    }

    @Test
    void theSlugCannotChange() throws Exception {
        String renamed = JsonPath.parse(agendax()).set("$.slug", "agenda").jsonString();
        assertThat(send(put("/api/v1/admin/projects/agendax"), renamed).getStatus()).isEqualTo(400);
    }

    @Test
    void theOpsNodeMustExist() throws Exception {
        String broken = JsonPath.parse(agendax()).set("$.opsNodeId", "nope").jsonString();
        var response = send(put("/api/v1/admin/projects/agendax"), broken);
        assertThat(response.getStatus()).isEqualTo(400);
        assertThat(body(response)).contains("nope");
    }

    @Test
    void oneToThreeKnownCategories() throws Exception {
        String four = JsonPath.parse(agendax()).set("$.categories", List.of("web", "java", "ai", "data")).jsonString();
        assertThat(send(put("/api/v1/admin/projects/agendax"), four).getStatus()).isEqualTo(400);
        String unknown = JsonPath.parse(agendax()).set("$.categories", List.of("cooking")).jsonString();
        assertThat(send(put("/api/v1/admin/projects/agendax"), unknown).getStatus()).isEqualTo(400);
    }

    @Test
    void deletingAProjectDeletesItsMetrics() throws Exception {
        assertThat(call(delete("/api/v1/admin/projects/gogodgo")).getStatus()).isEqualTo(204);
        assertThat(jdbc.queryForObject("select count(*) from project_metric where project_slug = 'gogodgo'",
                Integer.class)).isZero();
        assertThat(call(get("/api/v1/admin/projects/gogodgo")).getStatus()).isEqualTo(404);
    }

    @Test
    void eachWritePublishesOneChange(AssertablePublishedEvents events) throws Exception {
        String copy = JsonPath.parse(agendax()).set("$.slug", "agendax-copy").set("$.opsNodeId", null).jsonString();
        assertThat(send(post("/api/v1/admin/projects"), copy).getStatus()).isEqualTo(201);
        assertThat(send(put("/api/v1/admin/projects/agendax-copy"), copy).getStatus()).isEqualTo(200);

        var created = send(post("/api/v1/admin/projects/agendax-copy/metrics"), METRIC);
        assertThat(created.getStatus()).isEqualTo(201);
        Number id = JsonPath.read(body(created), "$.id");
        assertThat(send(put("/api/v1/admin/projects/agendax-copy/metrics/" + id), METRIC).getStatus()).isEqualTo(200);
        assertThat(call(delete("/api/v1/admin/projects/agendax-copy/metrics/" + id)).getStatus()).isEqualTo(204);
        assertThat(call(delete("/api/v1/admin/projects/agendax-copy")).getStatus()).isEqualTo(204);

        assertThat(changes(events)).isEqualTo(6);
    }

    @Test
    void aMetricBelongsToItsProject() throws Exception {
        Number gogodgoMetric = jdbc.queryForObject(
                "select id from project_metric where project_slug = 'gogodgo' order by sort_order limit 1", Long.class);
        assertThat(send(put("/api/v1/admin/projects/agendax/metrics/" + gogodgoMetric), METRIC).getStatus())
                .isEqualTo(404);
        assertThat(call(get("/api/v1/admin/projects/nope/metrics")).getStatus()).isEqualTo(404);
    }
}
