package fyi.petitlang.portfolio.profile;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.shared.ContentChanged;
import java.nio.charset.StandardCharsets;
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

/** Every successful profile write tells the rest of the application that content changed; nothing else does. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
@Transactional
@WithMockUser(username = "admin", roles = "ADMIN")
@ExtendWith(PublishedEventsExtension.class)
class ProfileAdminTest {

    static final String NEW_EXPERIENCE = """
            {"id": "intern-2027", "organization": "Example", "organizationNote": {"fr": "a", "en": "b", "zh": "c"},
             "role": {"fr": "a", "en": "b", "zh": "c"}, "location": {"fr": "a", "en": "b", "zh": "c"},
             "start": "2027-03", "end": null, "bullets": [{"fr": "a", "en": "b", "zh": "c"}]}
            """;

    @Autowired
    MockMvc mvc;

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
        return StreamSupport.stream(
                events.ofType(ContentChanged.class).matching(e -> e.area().equals("profile")).spliterator(), false)
                .count();
    }

    @Test
    void theProfileRoundTripsThroughPut(AssertablePublishedEvents events) throws Exception {
        String before = body(call(get("/api/v1/admin/profile")));

        assertThat(send(put("/api/v1/admin/profile"), before).getStatus()).isEqualTo(200);

        JSONAssert.assertEquals(before, body(call(get("/api/v1/admin/profile"))), JSONCompareMode.STRICT);
        assertThat(changes(events)).isEqualTo(1);
    }

    @Test
    void eachWritePublishesOneChange(AssertablePublishedEvents events) throws Exception {
        assertThat(send(post("/api/v1/admin/experiences"), NEW_EXPERIENCE).getStatus()).isEqualTo(201);
        assertThat(changes(events)).isEqualTo(1);

        String renamed = JsonPath.parse(NEW_EXPERIENCE).set("$.organization", "Renamed").jsonString();
        assertThat(send(put("/api/v1/admin/experiences/intern-2027"), renamed).getStatus()).isEqualTo(200);
        assertThat(changes(events)).isEqualTo(2);

        assertThat(call(delete("/api/v1/admin/experiences/intern-2027")).getStatus()).isEqualTo(204);
        assertThat(changes(events)).isEqualTo(3);
    }

    @Test
    void aRefusedWritePublishesNothing(AssertablePublishedEvents events) throws Exception {
        String profile = body(call(get("/api/v1/admin/profile")));
        String broken = JsonPath.parse(profile).set("$.headline.zh", "").jsonString();

        var response = send(put("/api/v1/admin/profile"), broken);

        assertThat(response.getStatus()).isEqualTo(400);
        assertThat((String) JsonPath.read(body(response), "$.errors[0].field")).isEqualTo("headline.zh");
        assertThat(changes(events)).isZero();
    }

    @Test
    void identifiersMustBeNewUnknownOrConsistent() throws Exception {
        String existing = JsonPath.parse(NEW_EXPERIENCE).set("$.id", "gogodgo").jsonString();
        assertThat(send(post("/api/v1/admin/experiences"), existing).getStatus()).isEqualTo(409);
        assertThat(send(put("/api/v1/admin/experiences/nope"),
                JsonPath.parse(NEW_EXPERIENCE).set("$.id", "nope").jsonString()).getStatus()).isEqualTo(404);
        assertThat(call(delete("/api/v1/admin/education/nope")).getStatus()).isEqualTo(404);
        assertThat(send(put("/api/v1/admin/experiences/gogodgo"), NEW_EXPERIENCE).getStatus()).isEqualTo(400);
    }

    @Test
    void educationAndSkillsAreEditableToo() throws Exception {
        String isep = JsonPath.read(body(call(get("/api/v1/admin/education"))), "$[?(@.id=='isep')]").toString();
        String isepJson = isep.substring(1, isep.length() - 1);
        assertThat(send(put("/api/v1/admin/education/isep"), isepJson).getStatus()).isEqualTo(200);

        String skills = body(call(get("/api/v1/admin/skills")));
        assertThat((Integer) JsonPath.read(skills, "$.length()")).isEqualTo(7);
        assertThat(send(post("/api/v1/admin/skills"), """
                {"id": "cloud", "sortOrder": 8, "name": {"fr": "Cloud", "en": "Cloud", "zh": "云"}, "items": ["R2"]}
                """).getStatus()).isEqualTo(201);
        assertThat(send(post("/api/v1/admin/skills"), """
                {"id": "empty", "sortOrder": 9, "name": {"fr": "x", "en": "x", "zh": "x"}, "items": []}
                """).getStatus()).isEqualTo(400);
    }
}
