package fyi.petitlang.portfolio.ops.internal;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/** A fixed window per visitor: at most {@code limit} requests per {@code window}. */
public class RateLimiter {

    private record Window(Instant start, int count) {
    }

    private final int limit;
    private final Duration window;
    private final Map<String, Window> windows = new ConcurrentHashMap<>();

    public RateLimiter(int limit, Duration window) {
        this.limit = limit;
        this.window = window;
    }

    public boolean tryAcquire(String clientIp, Instant now) {
        Window current = windows.compute(clientIp, (ip, old) -> old == null || ended(old, now)
                ? new Window(now, 1)
                : new Window(old.start(), old.count() + 1));
        return current.count() <= limit;
    }

    /** How long until this visitor may ask again. */
    public Duration retryAfter(String clientIp, Instant now) {
        Window current = windows.get(clientIp);
        if (current == null || ended(current, now)) {
            return Duration.ZERO;
        }
        return Duration.between(now, current.start().plus(window));
    }

    /** Forgets visitors whose window has ended, so the map does not grow forever. */
    public void sweep(Instant now) {
        windows.values().removeIf(w -> ended(w, now));
    }

    public int trackedClients() {
        return windows.size();
    }

    private boolean ended(Window w, Instant now) {
        return !now.isBefore(w.start().plus(window));
    }
}
