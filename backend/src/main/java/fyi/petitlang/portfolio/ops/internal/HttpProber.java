package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.ProbeOutcome;
import java.io.IOException;
import java.net.ConnectException;
import java.net.URI;
import java.net.UnknownHostException;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.nio.channels.UnresolvedAddressException;
import java.time.Duration;
import java.util.concurrent.Executors;
import javax.net.ssl.SSLException;

/** Checks a URL with one GET; 200–399 is a success, redirects are not followed. */
public class HttpProber implements Prober {

    private final Duration timeout;
    private final HttpClient client;

    public HttpProber(Duration timeout) {
        this.timeout = timeout;
        this.client = HttpClient.newBuilder()
                .connectTimeout(timeout)
                .followRedirects(HttpClient.Redirect.NEVER)
                .executor(Executors.newVirtualThreadPerTaskExecutor())
                .build();
    }

    @Override
    public ProbeOutcome probe(URI url) {
        long started = System.nanoTime();
        try {
            var request = HttpRequest.newBuilder(url)
                    .timeout(timeout)
                    .header("User-Agent", "petitlang-status")
                    .GET()
                    .build();
            int status = client.send(request, HttpResponse.BodyHandlers.discarding()).statusCode();
            boolean ok = status >= 200 && status < 400;
            return new ProbeOutcome(ok, since(started), status, ok ? null : "HTTP " + status);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            return new ProbeOutcome(false, since(started), null, "interrupted");
        } catch (IOException | RuntimeException e) {
            return new ProbeOutcome(false, since(started), null, reason(e));
        }
    }

    private static Duration since(long started) {
        return Duration.ofNanos(System.nanoTime() - started);
    }

    /** A short, safe reason: exception messages may carry addresses and must not reach visitors. */
    static String reason(Throwable error) {
        for (Throwable t = error; t != null; t = t.getCause()) {
            if (t instanceof UnknownHostException || t instanceof UnresolvedAddressException) {
                return "dns";
            }
            if (t instanceof SSLException) {
                return "tls";
            }
            if (t instanceof HttpTimeoutException) {
                return "timeout";
            }
        }
        for (Throwable t = error; t != null; t = t.getCause()) {
            if (t instanceof ConnectException) {
                return "connection refused";
            }
        }
        return "network error";
    }
}
