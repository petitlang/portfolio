package fyi.petitlang.portfolio.bdd;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.JsonPath;
import io.cucumber.java.en.Given;
import io.cucumber.java.en.When;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.jdbc.core.JdbcTemplate;

/** Steps that act as the admin: a session cookie and a CSRF token, kept for the scenario. */
public class AdminSteps {

    /** The setup token configured in application-test.yaml. */
    static final String SETUP_TOKEN = "test-setup-token-at-least-32-characters";

    private final ApiSteps api;
    private final JdbcTemplate jdbc;
    private String sessionCookie;
    private String csrfToken;

    public AdminSteps(ApiSteps api, JdbcTemplate jdbc) {
        this.api = api;
        this.jdbc = jdbc;
    }

    /** Fetches a CSRF token, which also opens a session. */
    private void openSession() {
        var response = api.send(HttpMethod.GET, "/api/v1/admin/csrf", new HttpHeaders(), null);
        assertThat(response.status()).as("GET /api/v1/admin/csrf: %s", response.body()).isEqualTo(200);
        keepSessionCookie(response.headers());
        csrfToken = JsonPath.read(response.body(), "$.token");
    }

    private void keepSessionCookie(HttpHeaders headers) {
        for (String cookie : headers.getOrEmpty(HttpHeaders.SET_COOKIE)) {
            if (cookie.startsWith("JSESSIONID=")) {
                sessionCookie = cookie.substring(0, cookie.indexOf(';') < 0 ? cookie.length() : cookie.indexOf(';'));
            }
        }
    }

    /** Headers of an admin request: the session, and the CSRF token unless left out on purpose. */
    public HttpHeaders adminHeaders(boolean withCsrf) {
        var headers = new HttpHeaders();
        if (sessionCookie != null) {
            headers.add(HttpHeaders.COOKIE, sessionCookie);
        }
        if (withCsrf && csrfToken != null) {
            headers.add("X-CSRF-TOKEN", csrfToken);
        }
        return headers;
    }

    /** Sends a request as the admin and keeps any new session cookie. */
    public ApiSteps.Response asAdmin(HttpMethod method, String path, String jsonBody, boolean withCsrf) {
        var response = api.send(method, path, adminHeaders(withCsrf), jsonBody);
        keepSessionCookie(response.headers());
        return response;
    }

    @When("I start the admin setup with the token {string}")
    public void iStartTheAdminSetupWithTheToken(String token) {
        openSession();
        var headers = adminHeaders(true);
        headers.add("X-Setup-Token", token);
        keepSessionCookie(api.send(HttpMethod.POST, "/api/v1/admin/setup", headers, null).headers());
    }

    @When("I start the admin setup with the right token")
    public void iStartTheAdminSetupWithTheRightToken() {
        iStartTheAdminSetupWithTheToken(SETUP_TOKEN);
    }

    @Given("I am signed in as the admin")
    public void iAmSignedInAsTheAdmin() {
        iStartTheAdminSetupWithTheRightToken();
        assertThat(api.last().status()).as("setup: %s", api.last().body()).isEqualTo(204);
    }

    @When("I GET {string} as the admin")
    public void iGetAsTheAdmin(String path) {
        asAdmin(HttpMethod.GET, path, null, true);
    }

    @When("I PUT {string} as the admin without the CSRF token")
    public void iPutWithoutTheCsrfToken(String path) {
        asAdmin(HttpMethod.PUT, path, "{}", false);
    }

    /** Reads an admin resource, changes one value, and sends it back with PUT. */
    @When("I set {string} to {string} in {string} as the admin")
    public void iSetInAsTheAdmin(String jsonPath, String value, String path) {
        var current = asAdmin(HttpMethod.GET, path, null, true);
        assertThat(current.status()).as("GET %s: %s", path, current.body()).isEqualTo(200);
        String changed = JsonPath.parse(current.body()).set(jsonPath, value).jsonString();
        asAdmin(HttpMethod.PUT, path, changed, true);
    }

    /** Like the step above, for values that are not strings: true, 3, null, ["web"]. */
    @When("I set {string} to the JSON value {string} in {string} as the admin")
    public void iSetJsonValueInAsTheAdmin(String jsonPath, String json, String path) {
        var current = asAdmin(HttpMethod.GET, path, null, true);
        assertThat(current.status()).as("GET %s: %s", path, current.body()).isEqualTo(200);
        Object value = JsonPath.parse("[" + json + "]").read("$[0]");
        asAdmin(HttpMethod.PUT, path, JsonPath.parse(current.body()).set(jsonPath, value).jsonString(), true);
    }

    @When("I PUT {string} as the admin with:")
    public void iPutAsTheAdminWith(String path, String body) {
        asAdmin(HttpMethod.PUT, path, body, true);
    }

    @When("I POST {string} as the admin with:")
    public void iPostAsTheAdminWith(String path, String body) {
        asAdmin(HttpMethod.POST, path, body, true);
    }

    /** A complete journal entry that does not say whether it is published. */
    @When("I write the journal entry {string} of {string} as the admin")
    public void iWriteTheJournalEntry(String id, String project) {
        asAdmin(HttpMethod.POST, "/api/v1/admin/projects/" + project + "/journal", """
                {"id": "%s", "sortOrder": 6, "date": "2026-12", "kind": "feedback",
                 "title": {"fr": "Un client a répondu", "en": "A client wrote back", "zh": "客户回信了"},
                 "gist": {"fr": "a", "en": "b", "zh": "c"}, "situation": {"fr": "a", "en": "b", "zh": "c"},
                 "reasoning": null, "action": {"fr": "a", "en": "b", "zh": "c"}, "result": null, "lesson": null,
                 "highlight": null, "images": [], "links": [], "tags": []}
                """.formatted(id), true);
    }

    @When("I DELETE {string} as the admin")
    public void iDeleteAsTheAdmin(String path) {
        asAdmin(HttpMethod.DELETE, path, null, true);
    }

    @Given("a passkey is already registered")
    public void aPasskeyIsAlreadyRegistered() {
        jdbc.update("insert into user_entities (id, name, display_name) values ('dGVzdA', 'admin', 'admin')");
        jdbc.update("""
                insert into user_credentials (credential_id, user_entity_user_id, public_key, backup_eligible,
                                              backup_state, label)
                values ('Y3JlZA', 'dGVzdA', '\\x00'::bytea, false, false, 'test key')
                """);
    }
}
