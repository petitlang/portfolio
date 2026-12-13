package fyi.petitlang.portfolio.publish;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.publish.internal.RebuildCoalescer;
import fyi.petitlang.portfolio.support.FakeSiteRebuilder;
import java.time.Duration;
import java.time.Instant;
import org.junit.jupiter.api.Test;

/** One rebuild after a quiet minute, or after five minutes of continuous saves. */
class RebuildCoalescerTest {

    static final Instant T0 = Instant.parse("2026-12-01T10:00:00Z");
    final FakeSiteRebuilder rebuilder = new FakeSiteRebuilder();
    final RebuildCoalescer coalescer = new RebuildCoalescer(rebuilder, Duration.ofSeconds(60), Duration.ofMinutes(5));

    @Test
    void nothingIsDueBeforeAQuietMinute() {
        coalescer.changed(T0);
        assertThat(coalescer.flushIfDue(T0.plusSeconds(59))).isFalse();
        assertThat(coalescer.flushIfDue(T0.plusSeconds(60))).isTrue();
        assertThat(rebuilder.requests()).isEqualTo(1);
        assertThat(coalescer.flushIfDue(T0.plusSeconds(600))).isFalse();
    }

    @Test
    void continuousSavesFlushAtTheFiveMinuteCapThenAfterTheLastSave() {
        Instant firstFlush = null;
        for (int s = 0; s <= 360; s += 30) {
            Instant at = T0.plusSeconds(s);
            coalescer.changed(at);
            if (coalescer.flushIfDue(at) && firstFlush == null) {
                firstFlush = at;
            }
        }
        assertThat(firstFlush).isEqualTo(T0.plusSeconds(300));
        assertThat(rebuilder.requests()).isEqualTo(1);

        assertThat(coalescer.flushIfDue(T0.plusSeconds(360 + 59))).isFalse();
        assertThat(coalescer.flushIfDue(T0.plusSeconds(360 + 60))).isTrue();
        assertThat(rebuilder.requests()).isEqualTo(2);
    }

    @Test
    void savesArriveInAnyOrder() {
        coalescer.changed(T0.plusSeconds(30));
        coalescer.changed(T0);
        assertThat(coalescer.flushIfDue(T0.plusSeconds(60))).isFalse();
        assertThat(coalescer.flushIfDue(T0.plusSeconds(90))).isTrue();
    }
}
