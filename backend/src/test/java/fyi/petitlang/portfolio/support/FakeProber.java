package fyi.petitlang.portfolio.support;

import fyi.petitlang.portfolio.ops.ProbeOutcome;
import fyi.petitlang.portfolio.ops.internal.Prober;
import java.net.URI;
import java.time.Duration;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** Answers checks from a script per URL; unscripted URLs answer "ok 100ms". */
public class FakeProber implements Prober {

    private final Map<URI, Deque<ProbeOutcome>> scripts = new ConcurrentHashMap<>();
    private final Map<URI, Duration> delays = new ConcurrentHashMap<>();
    private final Map<URI, RuntimeException> failures = new ConcurrentHashMap<>();

    public void reset() {
        scripts.clear();
        delays.clear();
        failures.clear();
    }

    /** Makes every check of this URL throw, as a broken HTTP client would. */
    public void blowUp(URI url, RuntimeException error) {
        failures.put(url, error);
    }

    public void answer(URI url, ProbeOutcome outcome, int times) {
        var queue = scripts.computeIfAbsent(url, u -> new ArrayDeque<>());
        synchronized (queue) {
            for (int i = 0; i < times; i++) {
                queue.addLast(outcome);
            }
        }
    }

    /** Makes every check of this URL take this long before answering. */
    public void delay(URI url, Duration delay) {
        delays.put(url, delay);
    }

    @Override
    public ProbeOutcome probe(URI url) {
        RuntimeException failure = failures.get(url);
        if (failure != null) {
            throw failure;
        }
        Duration delay = delays.get(url);
        if (delay != null) {
            try {
                Thread.sleep(delay);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return new ProbeOutcome(false, delay, null, "timeout");
            }
        }
        var queue = scripts.get(url);
        if (queue != null) {
            synchronized (queue) {
                if (!queue.isEmpty()) {
                    return queue.removeFirst();
                }
            }
        }
        return new ProbeOutcome(true, Duration.ofMillis(100), 200, null);
    }
}
