package fyi.petitlang.portfolio.ops.internal;

import java.time.Clock;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Every minute, forgets visitors whose rate-limit window has ended. */
@Component
class RateLimitSweep {

    private final RateLimiter limiter;
    private final Clock clock;

    RateLimitSweep(RateLimiter limiter, Clock clock) {
        this.limiter = limiter;
        this.clock = clock;
    }

    @Scheduled(fixedRate = 60_000)
    void sweep() {
        limiter.sweep(clock.instant());
    }
}
