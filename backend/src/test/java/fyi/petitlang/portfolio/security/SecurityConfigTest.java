package fyi.petitlang.portfolio.security;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import com.jayway.jsonpath.JsonPath;
import fyi.petitlang.portfolio.TestcontainersConfiguration;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** Who may call what, from which site. */
@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class SecurityConfigTest {

    static final String SITE = "https://petitlang.fyi";

    @Autowired
    MockMvc mvc;

    @Test
    void theSiteMayReadThePublicApiFromTheBrowser() throws Exception {
        var response = mvc.perform(get("/api/v1/projects").header(HttpHeaders.ORIGIN, SITE)).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat(response.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN)).isEqualTo(SITE);
    }

    @Test
    void otherSitesMayNot() throws Exception {
        var response = mvc.perform(get("/api/v1/projects").header(HttpHeaders.ORIGIN, "https://evil.example"))
                .andReturn().getResponse();
        assertThat(response.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN)).isNull();
    }

    @Test
    void thePublicApiIsReadOnly() throws Exception {
        int status = mvc.perform(post("/api/v1/projects").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andReturn().getResponse().getStatus();
        assertThat(status).isIn(403, 405);
    }

    @Test
    void passkeySignInStartsWithOptionsForThisSite() throws Exception {
        var response = mvc.perform(post("/webauthn/authenticate/options").with(csrf())).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(200);
        assertThat((String) JsonPath.read(response.getContentAsString(StandardCharsets.UTF_8), "$.rpId"))
                .isEqualTo("petitlang.fyi");
    }

    @Test
    void theAdminPageMaySendItsSessionFromTheSite() throws Exception {
        var response = mvc.perform(options("/api/v1/admin/me")
                        .header(HttpHeaders.ORIGIN, SITE)
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "PUT")
                        .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, "content-type,x-csrf-token"))
                .andReturn().getResponse();
        assertThat(response.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN)).isEqualTo(SITE);
        assertThat(response.getHeader(HttpHeaders.ACCESS_CONTROL_ALLOW_CREDENTIALS)).isEqualTo("true");
    }

    @Test
    void anonymousAdminCallsGetAProblem() throws Exception {
        var response = mvc.perform(get("/api/v1/admin/me")).andReturn().getResponse();
        assertThat(response.getStatus()).isEqualTo(401);
        assertThat(response.getContentType()).startsWith("application/problem+json");
    }

    @Test
    void pathsOutsideTheApiAreNotFound() throws Exception {
        assertThat(mvc.perform(get("/anything-else")).andReturn().getResponse().getStatus()).isEqualTo(404);
    }
}
