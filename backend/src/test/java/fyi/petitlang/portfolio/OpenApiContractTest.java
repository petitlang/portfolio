package fyi.petitlang.portfolio;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.TreeSet;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.client.RestClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.SerializationFeature;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ObjectNode;

/**
 * Writes the API's OpenAPI document to contracts/openapi.json, the contract the
 * frontend generates its types from, and checks it states the content types the
 * way frontend/src/lib/content/types.ts does. CI fails when the committed file
 * differs from what this test writes.
 */
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class OpenApiContractTest {

    static final Path CONTRACT = Path.of("..", "contracts", "openapi.json");
    static final JsonMapper JSON = JsonMapper.builder().enable(SerializationFeature.INDENT_OUTPUT).build();

    @LocalServerPort
    int port;

    JsonNode doc;

    @BeforeEach
    void fetchTheDocument() {
        String raw = RestClient.create("http://localhost:" + port).get().uri("/v3/api-docs").retrieve().body(String.class);
        doc = sorted(JSON.readTree(raw));
    }

    /** Keys sorted at every level, so the file only changes when the API does. */
    static JsonNode sorted(JsonNode node) {
        if (node.isObject()) {
            ObjectNode out = JSON.createObjectNode();
            new TreeSet<>(node.propertyNames()).forEach(k -> out.set(k, sorted(node.get(k))));
            return out;
        }
        if (node.isArray()) {
            var out = JSON.createArrayNode();
            node.values().forEach(v -> out.add(sorted(v)));
            return out;
        }
        return node;
    }

    @Test
    void writesTheContract() throws IOException {
        String text = JSON.writeValueAsString(doc).replace("\r\n", "\n") + "\n";
        Files.createDirectories(CONTRACT.getParent());
        Files.writeString(CONTRACT, text);
        assertThat(doc.at("/openapi").asString()).startsWith("3.1");
        assertThat(doc.at("/info/title").asString()).isEqualTo("petitlang.fyi API");
        assertThat(doc.at("/servers/0/url").asString()).isEqualTo("https://api.petitlang.fyi");
    }

    @Test
    void documentsThePublicReadEndpoints() {
        List<String> paths = new ArrayList<>(doc.get("paths").propertyNames());
        assertThat(paths).contains("/api/v1/profile", "/api/v1/projects", "/api/v1/projects/{slug}",
                "/api/v1/projects/{slug}/journal", "/api/v1/projects/{slug}/journal/{entry}", "/api/v1/ops/topology");
        assertThat(paths).noneMatch(p -> p.startsWith("/actuator"));
    }

    @Test
    void everyFieldIsRequiredAndNullableOnesSaySo() {
        JsonNode detail = doc.at("/components/schemas/ProjectDetail");
        List<String> required = new ArrayList<>();
        detail.get("required").values().forEach(v -> required.add(v.asString()));
        assertThat(required).contains("repoUrl", "team", "confidential", "demoUrl", "screenshots");
        assertThat(detail.at("/properties/repoUrl/type").toString()).isEqualTo("[\"string\",\"null\"]");
        assertThat(detail.at("/properties/title/type").asString()).isEqualTo("string");
    }

    @Test
    void aJournalEntrySaysWhatMayBeUnknown() {
        JsonNode entry = doc.at("/components/schemas/JournalEntry");
        assertThat(entry.at("/properties/reasoning/type").toString()).isEqualTo("[\"string\",\"null\"]");
        assertThat(entry.at("/properties/situation/type").asString()).isEqualTo("string");
        assertThat(entry.at("/properties/highlight/oneOf").toString()).contains("JournalHighlight", "\"null\"");
        List<String> kinds = new ArrayList<>();
        doc.at("/components/schemas/JournalKind/enum").values().forEach(v -> kinds.add(v.asString()));
        assertThat(kinds).containsExactlyInAnyOrder("feedback", "problem", "decision", "milestone");
    }

    @Test
    void enumsUseTheFrontendSpelling() {
        List<String> categories = new ArrayList<>();
        doc.at("/components/schemas/Category/enum").values().forEach(v -> categories.add(v.asString()));
        assertThat(categories).containsExactlyInAnyOrder(
                "web", "java", "python", "ai", "embedded", "security", "distributed", "data", "devops", "testing");
        // An optional ?category= must not make every project's categories nullable.
        assertThat(doc.at("/components/schemas/Category/type").toString()).isEqualTo("\"string\"");

        List<String> access = new ArrayList<>();
        doc.at("/components/schemas/DemoAccess/enum").values().forEach(v -> access.add(v.asString()));
        assertThat(access).containsExactlyInAnyOrder("public", "on-request");
        assertThat(doc.at("/components/schemas/ProjectSummary/required").toString()).contains("\"demoAccess\"");

        List<String> statuses = new ArrayList<>();
        doc.at("/components/schemas/NodeStatus/enum").values().forEach(v -> statuses.add(v.asString()));
        assertThat(statuses).containsExactlyInAnyOrder("unknown", "up", "degraded", "down", "not-deployed");
    }
}
