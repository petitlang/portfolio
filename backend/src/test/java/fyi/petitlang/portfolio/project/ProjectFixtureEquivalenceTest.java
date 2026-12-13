package fyi.petitlang.portfolio.project;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.shared.Lang;
import fyi.petitlang.portfolio.support.FixtureExpectations;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Locale;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.skyscreamer.jsonassert.JSONAssert;
import org.skyscreamer.jsonassert.JSONCompareMode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

/** The project API serves exactly what the static site shows, and hides unpublished projects. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class ProjectFixtureEquivalenceTest {

    @Autowired
    MockMvc mvc;

    @Autowired
    JdbcTemplate jdbc;

    private MockHttpServletResponse call(String path, Lang lang) throws Exception {
        return mvc.perform(get(path).param("lang", lang.name().toLowerCase(Locale.ROOT))).andReturn().getResponse();
    }

    private static String body(MockHttpServletResponse response) throws Exception {
        return response.getContentAsString(StandardCharsets.UTF_8);
    }

    @ParameterizedTest
    @EnumSource(Lang.class)
    void listEqualsTheFixtures(Lang lang) throws Exception {
        var response = call("/api/v1/projects", lang);
        assertThat(response.getStatus()).isEqualTo(200);
        JSONAssert.assertEquals(FixtureExpectations.projects(lang).toString(), body(response), JSONCompareMode.STRICT);
    }

    @ParameterizedTest
    @EnumSource(Lang.class)
    void everyDetailEqualsTheFixtures(Lang lang) throws Exception {
        for (String slug : FixtureExpectations.projectSlugs()) {
            var response = call("/api/v1/projects/" + slug, lang);
            assertThat(response.getStatus()).as(slug).isEqualTo(200);
            JSONAssert.assertEquals(slug, FixtureExpectations.project(slug, lang).toString(), body(response),
                    JSONCompareMode.STRICT);
        }
    }

    @Test
    @Transactional
    void unpublishedProjectsAreHidden() throws Exception {
        jdbc.update("update project set published = false where slug = 'campusmart'");

        List<String> slugs = JsonPath.read(body(call("/api/v1/projects", Lang.EN)), "$[*].slug");
        assertThat(slugs).hasSize(9).doesNotContain("campusmart");
        assertThat(call("/api/v1/projects/campusmart", Lang.EN).getStatus()).isEqualTo(404);
    }

    @Test
    void anOverlongSlugIsNotFound() throws Exception {
        var response = call("/api/v1/projects/" + "a".repeat(200), Lang.EN);
        assertThat(response.getStatus()).isEqualTo(404);
        assertThat(response.getContentType()).startsWith("application/problem+json");
    }
}
