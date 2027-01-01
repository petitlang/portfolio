package fyi.petitlang.portfolio.project;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.shared.Lang;
import fyi.petitlang.portfolio.support.FixtureExpectations;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.skyscreamer.jsonassert.JSONAssert;
import org.skyscreamer.jsonassert.JSONCompareMode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** The journal API serves exactly what the static site shows from journal.json. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class JournalFixtureEquivalenceTest {

    @Autowired
    MockMvc mvc;

    private String read(String path, Lang lang) throws Exception {
        var response = mvc.perform(get(path).param("lang", lang.code())).andReturn().getResponse();
        assertThat(response.getStatus()).as(path).isEqualTo(200);
        return response.getContentAsString(StandardCharsets.UTF_8);
    }

    @ParameterizedTest
    @EnumSource(Lang.class)
    void everyTimelineEqualsTheFile(Lang lang) throws Exception {
        for (String slug : FixtureExpectations.projectSlugs()) {
            JSONAssert.assertEquals(slug, FixtureExpectations.journal(slug, lang).toString(),
                    read("/api/v1/projects/" + slug + "/journal", lang), JSONCompareMode.STRICT);
        }
    }

    @ParameterizedTest
    @EnumSource(Lang.class)
    void everyStepEqualsTheFile(Lang lang) throws Exception {
        int compared = 0;
        for (String slug : FixtureExpectations.projectSlugs()) {
            for (String id : FixtureExpectations.journalEntryIds(slug)) {
                JSONAssert.assertEquals(slug + "/" + id, FixtureExpectations.journalEntry(slug, id, lang).toString(),
                        read("/api/v1/projects/" + slug + "/journal/" + id, lang), JSONCompareMode.STRICT);
                compared++;
            }
        }
        assertThat(compared).isEqualTo(FixtureExpectations.read("journal").size());
    }

    /** The bars of a before/after figure are drawn from these numbers: 20 must not become 20.0. */
    @Test
    void figuresKeepTheirNumbersAsWritten() throws Exception {
        String story = read("/api/v1/projects/gogodgo/journal/on-device-distance", Lang.EN);
        assertThat((Object) JsonPath.read(story, "$.highlight.before.amount")).isEqualTo(20);
        assertThat((Object) JsonPath.read(story, "$.highlight.after.amount")).isEqualTo(9.5);
    }
}
