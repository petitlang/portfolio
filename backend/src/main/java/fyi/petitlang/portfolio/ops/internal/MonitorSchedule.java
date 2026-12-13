package fyi.petitlang.portfolio.ops.internal;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Runs the monitor every 15 s and purges old results nightly; tests turn it off and drive rounds themselves. */
@Component
@ConditionalOnProperty(prefix = "portfolio.ops.monitor", name = "enabled", havingValue = "true", matchIfMissing = true)
class MonitorSchedule {

    private final StatusMonitor monitor;

    MonitorSchedule(StatusMonitor monitor) {
        this.monitor = monitor;
    }

    @Scheduled(fixedDelayString = "${portfolio.ops.probe-interval:15s}", initialDelayString = "5s")
    void round() {
        monitor.runRound();
    }

    @Scheduled(cron = "0 30 3 * * *", zone = "UTC")
    void purge() {
        monitor.purge();
    }
}
