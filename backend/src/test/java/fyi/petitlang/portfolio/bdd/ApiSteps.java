package fyi.petitlang.portfolio.bdd;

import static org.assertj.core.api.Assertions.assertThat;

import com.jayway.jsonpath.JsonPath;
import io.cucumber.java.en.Then;
import io.cucumber.java.en.When;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/**
 * Generic HTTP steps. Cucumber creates one instance per scenario; other step
 * classes inject this one to send requests and read the last response.
 */
public class ApiSteps {

    public record Response(int status, HttpHeaders headers, String body) {
    }

    private final RestClient client;
    private Response last;

    public ApiSteps(@Value("${local.server.port}") int port) {
        // The JDK client, whatever else is on the classpath: no connection pool to wait on.
        this.client = RestClient.builder()
                .baseUrl("http://localhost:" + port)
                .requestFactory(new JdkClientHttpRequestFactory())
                .build();
    }

    /** Sends a request and keeps the response, whatever its status. */
    public Response send(HttpMethod method, String path, HttpHeaders extraHeaders, String jsonBody) {
        var request = client.method(method).uri(path).headers(h -> h.addAll(extraHeaders));
        if (jsonBody != null) {
            request = request.contentType(MediaType.APPLICATION_JSON).body(jsonBody);
        }
        last = request.exchange((req, res) -> new Response(
                res.getStatusCode().value(),
                res.getHeaders(),
                new String(res.getBody().readAllBytes(), StandardCharsets.UTF_8)), true);
        return last;
    }

    public Response last() {
        return last;
    }

    @When("I GET {string}")
    public void iGet(String path) {
        send(HttpMethod.GET, path, new HttpHeaders(), null);
    }

    @When("I GET {string} {int} times with header {string} set to {string}")
    public void iGetTimesWithHeader(String path, int times, String header, String value) {
        var headers = new HttpHeaders();
        headers.add(header, value);
        for (int i = 0; i < times; i++) {
            send(HttpMethod.GET, path, headers, null);
        }
    }

    @Then("the response header {string} is {string}")
    public void theResponseHeaderIs(String header, String expected) {
        assertThat(last.headers().getFirst(header)).as(header).isEqualTo(expected);
    }

    @Then("the response has a {string} header")
    public void theResponseHasAHeader(String header) {
        assertThat(last.headers().getFirst(header)).as(header).isNotBlank();
    }

    @Then("the response status is {int}")
    public void theResponseStatusIs(int status) {
        assertThat(last.status()).as("status of %s", last.body()).isEqualTo(status);
    }

    @Then("the JSON at {string} is {string}")
    public void theJsonAtIs(String path, String expected) {
        Object value = JsonPath.read(last.body(), path);
        assertThat(String.valueOf(value)).as(path).isEqualTo(expected);
    }

    @Then("the JSON at {string} is null")
    public void theJsonAtIsNull(String path) {
        Object value = JsonPath.read(last.body(), path);
        assertThat(value).as(path).isNull();
    }

    @Then("the JSON at {string} has {int} items")
    public void theJsonAtHasItems(String path, int count) {
        List<?> items = JsonPath.read(last.body(), path);
        assertThat(items).as(path).hasSize(count);
    }

    @Then("the JSON at {string} lists {string}")
    public void theJsonAtLists(String path, String commaSeparated) {
        List<?> items = JsonPath.read(last.body(), path);
        List<String> expected = List.of(commaSeparated.split("\\s*,\\s*"));
        assertThat(items.stream().map(String::valueOf).toList()).as(path).isEqualTo(expected);
    }

    @Then("every JSON value at {string} is {string}")
    public void everyJsonValueAtIs(String path, String expected) {
        List<?> items = JsonPath.read(last.body(), path);
        assertThat(items).as(path).isNotEmpty();
        assertThat(items.stream().map(String::valueOf).toList()).as(path).allMatch(expected::equals);
    }

    @Then("the response is a problem with status {int} and title {string}")
    public void theResponseIsAProblem(int status, String title) {
        assertThat(last.status()).as("status of %s", last.body()).isEqualTo(status);
        assertThat(last.headers().getContentType())
                .as("content type")
                .isNotNull()
                .satisfies(type -> assertThat(type.isCompatibleWith(MediaType.APPLICATION_PROBLEM_JSON)).isTrue());
        assertThat((Integer) JsonPath.read(last.body(), "$.status")).isEqualTo(status);
        assertThat((String) JsonPath.read(last.body(), "$.title")).isEqualTo(title);
    }
}
