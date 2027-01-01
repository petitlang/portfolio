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
import fyi.petitlang.portfolio.support.FixtureExpectations;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.stream.StreamSupport;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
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

/** The rules of journal edits, and which of them the public site has to be rebuilt for. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
@Transactional
@WithMockUser(username = "admin", roles = "ADMIN")
@ExtendWith(PublishedEventsExtension.class)
class JournalAdminTest {

    static final String JOURNAL = "/api/v1/admin/projects/petitlang-fyi/journal";
    static final String ENTRY = JOURNAL + "/backend-online";
    static final String LINKS = "[{\"label\": {\"fr\": \"a\", \"en\": \"b\", \"zh\": \"c\"}, \"url\": \"https://example.com\"}]";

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

    String read(String path) throws Exception {
        var response = call(get(path));
        assertThat(response.getStatus()).as(path).isEqualTo(200);
        return body(response);
    }

    /** The JSON with one value replaced; {@code json} is written as JSON: "text", 3, null, []. */
    static String with(String entry, String path, String json) {
        return JsonPath.parse(entry).set(path, JsonPath.parse("[" + json + "]").read("$[0]")).jsonString();
    }

    /** A copy of a published step under another id. */
    String copy(String id) throws Exception {
        return with(read(ENTRY), "$.id", "\"" + id + "\"");
    }

    static long changes(AssertablePublishedEvents events) {
        return StreamSupport.stream(events.ofType(ContentChanged.class)
                .matching(e -> e.area().equals("projects")).spliterator(), false).count();
    }

    @Test
    void everyStepIsEditedAsInTheFileAndRoundTripsThroughPut() throws Exception {
        for (var step : FixtureExpectations.read("journal").values()) {
            String path = "/api/v1/admin/projects/" + step.get("projectSlug").asString() + "/journal/"
                    + step.get("id").asString();
            String expected = JsonPath.parse(step.toString()).delete("$.projectSlug")
                    .put("$", "status", "published").jsonString();
            JSONAssert.assertEquals(path, expected, read(path), JSONCompareMode.STRICT);
            assertThat(send(put(path), expected).getStatus()).as(path).isEqualTo(200);
            JSONAssert.assertEquals(path, expected, read(path), JSONCompareMode.STRICT);
        }
    }

    @Test
    void theEditorListsDraftsTooInTheSetOrder() throws Exception {
        String first = with(copy("the-idea"), "$.sortOrder", "0");
        assertThat(send(post(JOURNAL), with(first, "$.status", "\"draft\"")).getStatus()).isEqualTo(201);
        assertThat((List<?>) JsonPath.read(read(JOURNAL), "$[*].id")).first().isEqualTo("the-idea");
        assertThat((List<?>) JsonPath.read(read(JOURNAL), "$[*].id")).hasSize(6);
    }

    @Test
    void aNewStepIsADraftUnlessItSaysOtherwise() throws Exception {
        String silent = JsonPath.parse(copy("silent")).delete("$.status").jsonString();
        var created = send(post(JOURNAL), silent);
        assertThat(created.getStatus()).isEqualTo(201);
        assertThat((String) JsonPath.read(body(created), "$.status")).isEqualTo("draft");
        assertThat((String) JsonPath.read(read(JOURNAL + "/silent"), "$.status")).isEqualTo("draft");
    }

    /** An editor that leaves the status out must not quietly withdraw a published step. */
    @Test
    void anUpdateSaysWhetherTheStepIsPublished() throws Exception {
        String silent = JsonPath.parse(read(ENTRY)).delete("$.status").jsonString();
        assertThat(send(put(ENTRY), silent).getStatus()).isEqualTo(400);
        assertThat((String) JsonPath.read(read(ENTRY), "$.status")).isEqualTo("published");
    }

    @Test
    void anIdIsTakenOncePerProject() throws Exception {
        assertThat(send(post(JOURNAL), read(ENTRY)).getStatus()).isEqualTo(409);
        assertThat(send(post("/api/v1/admin/projects/agendax/journal"), read(ENTRY)).getStatus()).isEqualTo(201);
    }

    @Test
    void theIdCannotChange() throws Exception {
        assertThat(send(put(ENTRY), copy("renamed")).getStatus()).isEqualTo(400);
    }

    @Test
    void aStepIsFoundOnlyInItsOwnProject() throws Exception {
        String entry = read(ENTRY);
        for (String elsewhere : List.of("/api/v1/admin/projects/gogodgo/journal/backend-online", JOURNAL + "/nope",
                "/api/v1/admin/projects/nope/journal/backend-online")) {
            String id = elsewhere.substring(elsewhere.lastIndexOf('/') + 1);
            assertThat(call(get(elsewhere)).getStatus()).as(elsewhere).isEqualTo(404);
            assertThat(send(put(elsewhere), with(entry, "$.id", "\"" + id + "\"")).getStatus()).as(elsewhere)
                    .isEqualTo(404);
            assertThat(call(delete(elsewhere)).getStatus()).as(elsewhere).isEqualTo(404);
        }
        assertThat(call(get("/api/v1/admin/projects/nope/journal")).getStatus()).isEqualTo(404);
        assertThat(send(post("/api/v1/admin/projects/nope/journal"), entry).getStatus()).isEqualTo(404);
    }

    /** The same rules as journalEntry in frontend/src/lib/content/schema.ts. */
    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', textBlock = """
            $.date              | "2026-13"                                     | date
            $.date              | "2026-12-32"                                  | date
            $.date              | "13/12/2026"                                  | date
            $.date              | "2026-02-30"                                  | 2026-02-30
            $.kind              | "party"                                       |
            $.kind              | null                                          | kind
            $.title.zh          | ""                                            | title.zh
            $.situation         | null                                          | situation
            $.reasoning         | {"fr": "a", "en": "b"}                        | reasoning.zh
            $.lesson            | {"fr": " ", "en": "b", "zh": "c"}             | lesson.fr
            $.tags              | [""]                                          | tags
            $.links[0].url      | "http://example.com"                          | links[0].url
            $.links[0].url      | "javascript:alert(1)"                         | links[0].url
            $.links[0].label.en | ""                                            | links[0].label.en
            $.images            | null                                          | images
            $.highlight         | {"label": {"fr": "a", "en": "b", "zh": "c"}}  | highlight
            $.status            | "maybe"                                       |
            """)
    void aStepThatBreaksARuleIsRefused(String path, String json, String named) throws Exception {
        var response = send(put(ENTRY), with(read(ENTRY), path, json));
        assertThat(response.getStatus()).as(body(response)).isEqualTo(400);
        if (named != null) {
            assertThat(body(response)).contains(named);
        }
    }

    static String image(String src) {
        return """
                {"src": "%s", "width": 1280, "height": 576, "alt": {"fr": "a", "en": "b", "zh": "c"},
                 "caption": {"fr": "a", "en": "b", "zh": "c"}}
                """.formatted(src);
    }

    @Test
    void atMostTwoImagesFromTheSiteOrOverHttps() throws Exception {
        String here = image("/journal/a.webp");
        String there = image("https://assets.petitlang.fyi/a.webp");
        String entry = read(ENTRY);
        assertThat(send(put(ENTRY), with(entry, "$.images", "[" + here + "," + there + "]")).getStatus()).isEqualTo(200);
        for (String refused : List.of(here + "," + there + "," + here, image("http://example.com/a.webp"),
                image("a.webp"), here.replace("1280", "0"))) {
            var response = send(put(ENTRY), with(entry, "$.images", "[" + refused + "]"));
            assertThat(response.getStatus()).as(refused).isEqualTo(400);
            assertThat(body(response)).contains("images");
        }
    }

    @Test
    void aHighlightIsAValueOrAChangeNotBoth() throws Exception {
        String text = "{\"fr\": \"a\", \"en\": \"b\", \"zh\": \"c\"}";
        String figure = "{\"amount\": %s, \"text\": " + text + "}";
        String change = "{\"label\": " + text + ", \"before\": " + figure.formatted("24") + ", \"after\": "
                + figure.formatted("9.5") + "}";
        String entry = read(ENTRY);
        assertThat(send(put(ENTRY), with(entry, "$.highlight", change)).getStatus()).isEqualTo(200);
        assertThat((Object) JsonPath.read(read(ENTRY), "$.highlight.before.amount")).isEqualTo(24);

        String both = change.replaceFirst("\\{", "{\"value\": " + text + ", ");
        String halfway = "{\"label\": " + text + ", \"before\": " + figure.formatted("24") + "}";
        for (String refused : List.of(both, halfway, change.replace("9.5", "-1"))) {
            var response = send(put(ENTRY), with(entry, "$.highlight", refused));
            assertThat(response.getStatus()).as(refused).isEqualTo(400);
            assertThat(body(response)).contains("highlight");
        }
    }

    @ParameterizedTest
    @ValueSource(strings = {"Bad", "under_score", "-edge", "edge-", "two--dashes", "_", ""})
    void anIdIsLowerCaseWordsJoinedByDashes(String id) throws Exception {
        assertThat(send(post(JOURNAL), copy(id)).getStatus()).isEqualTo(400);
    }

    @ParameterizedTest
    @ValueSource(strings = {"\"2026-12\"", "\"2028-02-29\"", "null"})
    void aDateIsADayAMonthOrUnknown(String date) throws Exception {
        assertThat(send(put(ENTRY), with(read(ENTRY), "$.date", date)).getStatus()).isEqualTo(200);
        assertThat((Object) JsonPath.read(read(ENTRY), "$.date"))
                .isEqualTo("null".equals(date) ? null : date.replace("\"", ""));
    }

    @Test
    void aDraftWithLinksAlsoKeepsItsProjectFromBecomingConfidential() throws Exception {
        String agendax = "/api/v1/admin/projects/agendax";
        String draft = with(with(copy("draft"), "$.status", "\"draft\""), "$.links", LINKS);
        assertThat(send(post(agendax + "/journal"), draft).getStatus()).isEqualTo(201);

        String confidential = with(with(read(agendax), "$.repoUrl", "null"), "$.confidential", "true");
        assertThat(send(put(agendax), confidential).getStatus()).isEqualTo(409);
        assertThat((Boolean) JsonPath.read(read(agendax), "$.confidential")).isFalse();

        assertThat(send(put(agendax + "/journal/draft"), with(draft, "$.links", "[]")).getStatus()).isEqualTo(200);
        assertThat(send(put(agendax), confidential).getStatus()).isEqualTo(200);
        assertThat(send(put(agendax + "/journal/draft"), draft).getStatus()).isEqualTo(400);
        assertThat(send(post(agendax + "/journal"), with(draft, "$.id", "\"other\"")).getStatus()).isEqualTo(400);
    }

    @Test
    void onlyWhatVisitorsSeeRebuildsTheSite(AssertablePublishedEvents events) throws Exception {
        String draft = with(copy("step"), "$.status", "\"draft\"");
        String published = with(draft, "$.status", "\"published\"");
        String step = JOURNAL + "/step";

        assertThat(send(post(JOURNAL), draft).getStatus()).isEqualTo(201);
        assertThat(send(put(step), with(draft, "$.sortOrder", "8")).getStatus()).isEqualTo(200);
        assertThat(changes(events)).as("writing a draft").isZero();

        assertThat(send(put(step), published).getStatus()).isEqualTo(200);
        assertThat(changes(events)).as("publishing").isEqualTo(1);
        assertThat(send(put(step), with(published, "$.sortOrder", "9")).getStatus()).isEqualTo(200);
        assertThat(changes(events)).as("changing a published step").isEqualTo(2);
        assertThat(send(put(step), with(published, "$.date", "\"2026-13\"")).getStatus()).isEqualTo(400);
        assertThat(changes(events)).as("a refused change").isEqualTo(2);
        assertThat(send(put(step), draft).getStatus()).isEqualTo(200);
        assertThat(changes(events)).as("withdrawing").isEqualTo(3);
        assertThat(call(delete(step)).getStatus()).isEqualTo(204);
        assertThat(changes(events)).as("deleting a draft").isEqualTo(3);

        assertThat(send(post(JOURNAL), published).getStatus()).isEqualTo(201);
        assertThat(changes(events)).as("creating a published step").isEqualTo(4);
        assertThat(call(delete(step)).getStatus()).isEqualTo(204);
        assertThat(changes(events)).as("deleting a published step").isEqualTo(5);
        assertThat(call(get(step)).getStatus()).isEqualTo(404);
    }

    @Test
    void theJournalOfAnUnpublishedProjectRebuildsNothing(AssertablePublishedEvents events) throws Exception {
        jdbc.update("update project set published = false where slug = 'petitlang-fyi'");
        assertThat(send(put(ENTRY), with(read(ENTRY), "$.sortOrder", "9")).getStatus()).isEqualTo(200);
        assertThat(send(post(JOURNAL), copy("step")).getStatus()).isEqualTo(201);
        assertThat(call(delete(ENTRY)).getStatus()).isEqualTo(204);
        assertThat(changes(events)).isZero();
    }

    @Test
    void deletingAProjectDeletesItsJournal() throws Exception {
        assertThat(call(delete("/api/v1/admin/projects/gogodgo")).getStatus()).isEqualTo(204);
        assertThat(jdbc.queryForObject("select count(*) from project_entry where project_slug = 'gogodgo'",
                Integer.class)).isZero();
    }

    /** The database keeps the same rules, whoever writes to it. */
    @ParameterizedTest
    @ValueSource(strings = {
        "entry_id = 'Bad Id'", "entry_id = 'explorable-diagram'", "entry_date = '12/2026'", "entry_date = '2026-13'",
        "kind = 'party'", "status = 'maybe'", "title = null", "images = '[1, 2, 3]'"})
    void theDatabaseRefusesWhatTheApiRefuses(String change) {
        assertThatThrownBy(() -> jdbc.update("update project_entry set " + change + " where entry_id = 'backend-online'"))
                .isInstanceOf(DataIntegrityViolationException.class);
    }
}
