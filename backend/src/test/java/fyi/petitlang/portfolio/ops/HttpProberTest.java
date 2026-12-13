package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import fyi.petitlang.portfolio.ops.internal.HttpProber;
import fyi.petitlang.portfolio.ops.internal.ServiceToken;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.URI;
import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicReference;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

/** Real HTTP checks against a local server: every failure is a short reason, never an exception. */
class HttpProberTest {

    static final AtomicReference<List<String>> ACCESS_HEADERS = new AtomicReference<>();
    static final String SECRET = "access-secret-0123456789abcdef";

    static HttpServer server;
    static String base;
    final HttpProber prober = new HttpProber(Duration.ofSeconds(5));

    @BeforeAll
    static void startServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());
        server.createContext("/ok", exchange -> {
            exchange.sendResponseHeaders(200, -1);
            exchange.close();
        });
        server.createContext("/unavailable", exchange -> {
            exchange.sendResponseHeaders(503, -1);
            exchange.close();
        });
        server.createContext("/moved", exchange -> {
            exchange.getResponseHeaders().add("Location", "/ok");
            exchange.sendResponseHeaders(302, -1);
            exchange.close();
        });
        // Answers 302 to wherever ?to= says, as Cloudflare Access does to its login page.
        server.createContext("/redirect", exchange -> {
            String target = exchange.getRequestURI().getRawQuery().substring("to=".length());
            exchange.getResponseHeaders().add("Location", URLDecoder.decode(target, StandardCharsets.UTF_8));
            exchange.sendResponseHeaders(302, -1);
            exchange.close();
        });
        // Remembers the Access service token headers it received; a missing header is null.
        server.createContext("/whoami", exchange -> {
            var headers = exchange.getRequestHeaders();
            ACCESS_HEADERS.set(Arrays.asList(
                    headers.getFirst("CF-Access-Client-Id"), headers.getFirst("CF-Access-Client-Secret")));
            exchange.sendResponseHeaders(200, -1);
            exchange.close();
        });
        server.createContext("/hang", exchange -> {
            try {
                Thread.sleep(Duration.ofSeconds(30));
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
            exchange.close();
        });
        server.start();
        base = "http://127.0.0.1:" + server.getAddress().getPort();
    }

    @AfterAll
    static void stopServer() {
        server.stop(0);
    }

    @Test
    void aWorkingServiceIsOk() {
        var outcome = prober.probe(URI.create(base + "/ok"));
        assertThat(outcome.ok()).isTrue();
        assertThat(outcome.httpStatus()).isEqualTo(200);
        assertThat(outcome.failure()).isNull();
    }

    @Test
    void aRedirectCountsAsOk() {
        var outcome = prober.probe(URI.create(base + "/moved"));
        assertThat(outcome.ok()).isTrue();
        assertThat(outcome.httpStatus()).isEqualTo(302);
    }

    static URI redirectTo(String target) {
        return URI.create(base + "/redirect?to=" + URLEncoder.encode(target, StandardCharsets.UTF_8));
    }

    /** Access answers a protected demo with its login page: the demo itself was never reached. */
    @Test
    void aRedirectToTheCloudflareAccessLoginIsAFailure() {
        var outcome = prober.probe(redirectTo(
                "https://petitlang.cloudflareaccess.com/cdn-cgi/access/login/ctf2.petitlang.fyi?kid=1&redirect_url=%2F"));
        assertThat(outcome.ok()).isFalse();
        assertThat(outcome.httpStatus()).isEqualTo(302);
        assertThat(outcome.failure()).isEqualTo("access login");
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "https://example.com/elsewhere",
        // Look-alikes: the host must end with ".cloudflareaccess.com".
        "https://cloudflareaccess.com.example.net/login",
        "https://notcloudflareaccess.com/login",
        "/ok"})
    void anyOtherRedirectCountsAsOk(String target) {
        var outcome = prober.probe(redirectTo(target));
        assertThat(outcome.ok()).isTrue();
        assertThat(outcome.httpStatus()).isEqualTo(302);
        assertThat(outcome.failure()).isNull();
    }

    static HttpProber proberWithToken(String clientId, String clientSecret, String... hosts) {
        return new HttpProber(Duration.ofSeconds(5), new ServiceToken(clientId, clientSecret, List.of(hosts)));
    }

    /** The CF-Access-Client-Id and CF-Access-Client-Secret headers one check sent. */
    static List<String> accessHeadersSentBy(HttpProber prober) {
        ACCESS_HEADERS.set(null);
        assertThat(prober.probe(URI.create(base + "/whoami")).ok()).isTrue();
        return ACCESS_HEADERS.get();
    }

    @Test
    void aListedHostGetsTheAccessServiceToken() {
        var withToken = proberWithToken("client-id.access", SECRET, "ctf2.petitlang.fyi", "127.0.0.1");
        assertThat(accessHeadersSentBy(withToken)).containsExactly("client-id.access", SECRET);
    }

    @Test
    void noOtherHostEverGetsTheToken() {
        assertThat(accessHeadersSentBy(prober)).containsOnlyNulls();
        // Only the exact host counts: not another name for the same machine, not the end of its name.
        var elsewhere = proberWithToken("client-id.access", SECRET, "ctf2.petitlang.fyi", "localhost", "0.0.1");
        assertThat(accessHeadersSentBy(elsewhere)).containsOnlyNulls();
    }

    @Test
    void noTokenIsSentUnlessBothItsIdAndSecretAreSet() {
        assertThat(accessHeadersSentBy(proberWithToken("client-id.access", "", "127.0.0.1"))).containsOnlyNulls();
        assertThat(accessHeadersSentBy(proberWithToken("", SECRET, "127.0.0.1"))).containsOnlyNulls();
    }

    @Test
    void theSecretNeverShowsInAFailureOrInText() {
        var withToken = proberWithToken("client-id.access", SECRET, "127.0.0.1");
        assertThat(withToken.probe(URI.create(base + "/unavailable")).failure()).isEqualTo("HTTP 503");
        assertThat(new ServiceToken("client-id.access", SECRET, List.of("127.0.0.1")).toString())
                .contains("client-id.access")
                .doesNotContain(SECRET);
    }

    @Test
    void aServerErrorIsAFailureNamedByItsStatus() {
        var outcome = prober.probe(URI.create(base + "/unavailable"));
        assertThat(outcome.ok()).isFalse();
        assertThat(outcome.failure()).isEqualTo("HTTP 503");
    }

    @Test
    void aServiceThatNeverAnswersTimesOut() {
        long started = System.nanoTime();
        var outcome = prober.probe(URI.create(base + "/hang"));
        assertThat(Duration.ofNanos(System.nanoTime() - started)).isLessThan(Duration.ofSeconds(6));
        assertThat(outcome.ok()).isFalse();
        assertThat(outcome.failure()).isEqualTo("timeout");
    }

    @Test
    void aClosedPortRefusesTheConnection() throws IOException {
        int port;
        try (var socket = new ServerSocket(0)) {
            port = socket.getLocalPort();
        }
        var outcome = prober.probe(URI.create("http://127.0.0.1:" + port + "/"));
        assertThat(outcome.ok()).isFalse();
        assertThat(outcome.failure()).isEqualTo("connection refused");
    }

    @Test
    void anUnknownHostIsADnsFailure() {
        var outcome = prober.probe(URI.create("https://no-such-host.invalid/"));
        assertThat(outcome.ok()).isFalse();
        assertThat(outcome.failure()).isEqualTo("dns");
    }
}
