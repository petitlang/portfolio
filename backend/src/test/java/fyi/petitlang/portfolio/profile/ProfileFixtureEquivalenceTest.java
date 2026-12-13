package fyi.petitlang.portfolio.profile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.shared.Lang;
import fyi.petitlang.portfolio.support.FixtureExpectations;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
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

/** The profile API serves exactly what the static site shows from its fixture files. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class ProfileFixtureEquivalenceTest {

    @Autowired
    MockMvc mvc;

    @ParameterizedTest
    @EnumSource(Lang.class)
    void profileEqualsTheFixtures(Lang lang) throws Exception {
        var response = mvc.perform(get("/api/v1/profile").param("lang", lang.name().toLowerCase(Locale.ROOT)))
                .andReturn().getResponse();

        assertThat(response.getStatus()).isEqualTo(200);
        JSONAssert.assertEquals(
                FixtureExpectations.profilePage(lang).toString(),
                response.getContentAsString(StandardCharsets.UTF_8),
                JSONCompareMode.STRICT);
    }
}
