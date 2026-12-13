package fyi.petitlang.portfolio.publish.internal;

import java.time.Clock;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

/**
 * A burst of saves waits in memory: a restart in that minute would lose its
 * rebuild. So every start schedules one rebuild, coalesced with any new saves.
 */
@Component
public class PublishOnStartup {

    private final RebuildCoalescer coalescer;
    private final Clock clock;

    public PublishOnStartup(RebuildCoalescer coalescer, Clock clock) {
        this.coalescer = coalescer;
        this.clock = clock;
    }

    @EventListener(ApplicationReadyEvent.class)
    public void rebuildAfterStart() {
        coalescer.changed(clock.instant());
    }
}
