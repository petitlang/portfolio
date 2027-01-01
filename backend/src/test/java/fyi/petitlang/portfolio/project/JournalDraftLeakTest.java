package fyi.petitlang.portfolio.project;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.support.FixtureExpectations;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.servlet.mvc.method.annotation.RequestMappingHandlerMapping;

/** A draft cannot be read, listed or even guessed through the public API. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
@Transactional
class JournalDraftLeakTest {

    static final String DRAFT = "not-ready-yet";
    /** In every text of the draft; no published content contains it. */
    static final String MARK = "XQZDRAFT";

    @Autowired MockMvc mvc;
    @Autowired JdbcTemplate jdbc;
    @Autowired @Qualifier("requestMappingHandlerMapping") RequestMappingHandlerMapping mappings;

    @BeforeEach
    void aDraftIsWaiting() {
        String text = "'{\"fr\":\"%1$s\",\"en\":\"%1$s\",\"zh\":\"%1$s\"}'::jsonb".formatted(MARK);
        jdbc.update("""
                insert into project_entry (project_slug, entry_id, sort_order, entry_date, kind, title, gist, situation,
                                           reasoning, action, result, lesson, highlight, images, links, tags)
                values ('petitlang-fyi', '%1$s', 99, '2026-12', 'problem', %2$s, %2$s, %2$s, %2$s, %2$s, %2$s, %2$s,
                        null, '[]', '[]', '["%3$s"]')
                """.formatted(DRAFT, text, MARK));
    }

    MockHttpServletResponse read(String path) throws Exception {
        return mvc.perform(get(path)).andReturn().getResponse();
    }

    static String body(MockHttpServletResponse response) throws Exception {
        return response.getContentAsString(StandardCharsets.UTF_8);
    }

    /** Every public GET address the application knows, including ones added after this test. */
    List<String> publicPaths() {
        var patterns = new TreeSet<String>();
        mappings.getHandlerMethods().keySet().forEach(mapping -> {
            var methods = mapping.getMethodsCondition().getMethods();
            if (methods.isEmpty() || methods.contains(RequestMethod.GET)) {
                patterns.addAll(mapping.getPatternValues());
            }
        });
        patterns.removeIf(p -> !p.startsWith("/api/v1/") || p.startsWith("/api/v1/admin"));
        return List.copyOf(patterns);
    }

    /** The pattern with each {variable} replaced by every project and every journal entry id, the draft's included. */
    static List<String> addresses(String pattern) {
        var values = new ArrayList<>(FixtureExpectations.projectSlugs());
        values.add(DRAFT);
        values.addAll(FixtureExpectations.journalEntryIds("petitlang-fyi"));
        List<String> addresses = List.of(pattern);
        while (addresses.getFirst().contains("{")) {
            addresses = addresses.stream()
                    .flatMap(a -> values.stream().map(v -> a.replaceFirst("\\{[^}]+}", v)))
                    .toList();
        }
        return addresses;
    }

    @Test
    void noPublicAddressShowsTheDraft() throws Exception {
        var paths = publicPaths();
        assertThat(paths).contains("/api/v1/projects/{slug}", "/api/v1/projects/{slug}/journal",
                "/api/v1/projects/{slug}/journal/{entry}");
        for (String pattern : paths) {
            for (String address : addresses(pattern)) {
                for (String lang : List.of("fr", "en", "zh")) {
                    var response = read(address + "?lang=" + lang);
                    assertThat(body(response)).as(address).doesNotContain(MARK);
                    if (response.getStatus() == 200) {
                        assertThat(body(response)).as(address).doesNotContain(DRAFT);
                    }
                }
            }
        }
    }

    /** Asking for a draft by its exact address is answered word for word like asking for nothing. */
    @Test
    void aDraftIsAnsweredLikeAnEntryThatNeverExisted() throws Exception {
        var draft = read("/api/v1/projects/petitlang-fyi/journal/" + DRAFT);
        var nothing = read("/api/v1/projects/petitlang-fyi/journal/never-written");
        assertThat(draft.getStatus()).isEqualTo(404);
        assertThat(body(draft)).isEqualTo(body(nothing).replace("never-written", DRAFT));
        assertThat(draft.getHeaderNames()).isEqualTo(nothing.getHeaderNames());
    }

    @Test
    void publishingIsWhatMakesItVisible() throws Exception {
        jdbc.update("update project_entry set status = 'published' where entry_id = ?", DRAFT);
        assertThat(body(read("/api/v1/projects/petitlang-fyi/journal"))).contains(DRAFT, MARK);
        assertThat(body(read("/api/v1/projects/petitlang-fyi/journal/" + DRAFT))).contains(MARK);
    }

    @Test
    void anUnpublishedProjectHidesItsPublishedEntries() throws Exception {
        jdbc.update("update project set published = false where slug = 'petitlang-fyi'");
        assertThat(read("/api/v1/projects/petitlang-fyi/journal").getStatus()).isEqualTo(404);
        assertThat(read("/api/v1/projects/petitlang-fyi/journal/backend-online").getStatus()).isEqualTo(404);
    }
}
