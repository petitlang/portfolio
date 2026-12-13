package fyi.petitlang.portfolio.publish;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.publish.internal.PublishOnStartup;
import fyi.petitlang.portfolio.publish.internal.RebuildCoalescer;
import fyi.petitlang.portfolio.support.FakeSiteRebuilder;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

/** A burst of saves lives in memory: after a restart the site is rebuilt once, in case one was lost. */
class PublishOnStartupTest {

    @Test
    void aRestartSchedulesOneRebuild() {
        Instant now = Instant.parse("2026-12-01T10:00:00Z");
        var rebuilder = new FakeSiteRebuilder();
        var coalescer = new RebuildCoalescer(rebuilder, Duration.ofSeconds(60), Duration.ofMinutes(5));

        new PublishOnStartup(coalescer, Clock.fixed(now, ZoneOffset.UTC)).rebuildAfterStart();

        assertThat(coalescer.waitingChanges()).isEqualTo(1);
        assertThat(coalescer.flushIfDue(now.plusSeconds(60))).isTrue();
        assertThat(rebuilder.requests()).isEqualTo(1);
    }
}
