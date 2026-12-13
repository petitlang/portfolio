package fyi.petitlang.portfolio.publish.internal;

import java.time.Duration;
import java.time.Instant;
import org.jspecify.annotations.Nullable;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.web.client.RestClientResponseException;

/**
 * Turns a burst of saves into one rebuild: due a quiet period after the last
 * save, or at the latest a maximum delay after the first one. A refused
 * request keeps the burst and waits another quiet period before trying again.
 */
public class RebuildCoalescer {

    private static final Logger log = LoggerFactory.getLogger(RebuildCoalescer.class);

    private final SiteRebuilder rebuilder;
    private final Duration quietPeriod;
    private final Duration maxDelay;

    private @Nullable Instant first;
    private @Nullable Instant last;
    private int waiting;

    public RebuildCoalescer(SiteRebuilder rebuilder, Duration quietPeriod, Duration maxDelay) {
        this.rebuilder = rebuilder;
        this.quietPeriod = quietPeriod;
        this.maxDelay = maxDelay;
    }

    public synchronized void changed(Instant at) {
        first = first == null || at.isBefore(first) ? at : first;
        last = last == null || at.isAfter(last) ? at : last;
        waiting++;
    }

    /** Requests a rebuild if one is due; true when it was requested and accepted. */
    public synchronized boolean flushIfDue(Instant now) {
        if (first == null || last == null) {
            return false;
        }
        boolean due = !now.isBefore(last.plus(quietPeriod)) || !now.isBefore(first.plus(maxDelay));
        if (!due) {
            return false;
        }
        try {
            rebuilder.requestRebuild();
        } catch (RuntimeException e) {
            log.warn("Site rebuild request failed ({}); trying again after a quiet minute", describe(e));
            first = now;
            last = now;
            return false;
        }
        first = null;
        last = null;
        waiting = 0;
        return true;
    }

    /** How many saves wait for the next rebuild. */
    public synchronized int waitingChanges() {
        return waiting;
    }

    /** Only the status: the request carried the token and must never reach the logs. */
    private static String describe(RuntimeException e) {
        return e instanceof RestClientResponseException response
                ? "HTTP " + response.getStatusCode().value()
                : e.getClass().getSimpleName();
    }
}
