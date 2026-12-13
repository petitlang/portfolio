package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;

import com.sun.net.httpserver.HttpServer;
import fyi.petitlang.portfolio.ops.internal.HttpProber;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.net.ServerSocket;
import java.net.URI;
import java.time.Duration;
import java.util.concurrent.Executors;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

/** Real HTTP checks against a local server: every failure is a short reason, never an exception. */
class HttpProberTest {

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
