package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.ops.internal.RateLimiter;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

class RateLimiterTest {

    static final Instant T0 = Instant.parse("2026-12-01T10:00:00Z");
    final RateLimiter limiter = new RateLimiter(30, Duration.ofSeconds(60));

    @Test
    void thirtyRequestsAMinutePerVisitor() {
        for (int i = 0; i < 30; i++) {
            assertThat(limiter.tryAcquire("203.0.113.9", T0.plusSeconds(i))).as("request %d", i + 1).isTrue();
        }
        assertThat(limiter.tryAcquire("203.0.113.9", T0.plusSeconds(30))).isFalse();
        assertThat(limiter.retryAfter("203.0.113.9", T0.plusSeconds(30))).isEqualTo(Duration.ofSeconds(30));
    }

    @Test
    void theNextWindowStartsAfresh() {
        for (int i = 0; i < 31; i++) {
            limiter.tryAcquire("203.0.113.9", T0);
        }
        assertThat(limiter.tryAcquire("203.0.113.9", T0.plusSeconds(60))).isTrue();
    }

    @Test
    void visitorsHaveTheirOwnBudget() {
        for (int i = 0; i < 31; i++) {
            limiter.tryAcquire("203.0.113.9", T0);
        }
        assertThat(limiter.tryAcquire("198.51.100.7", T0)).isTrue();
    }

    @Test
    void theSweepForgetsFinishedWindowsOnly() {
        limiter.tryAcquire("203.0.113.9", T0);
        limiter.tryAcquire("198.51.100.7", T0.plusSeconds(50));

        limiter.sweep(T0.plusSeconds(70));

        assertThat(limiter.trackedClients()).isEqualTo(1);
    }
}
