package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.NodeStatus;
import java.time.Instant;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Opens an incident when a node goes down and none is open yet, and closes it
 * once the node is up or degraded and answers again. A restart while a node is
 * down therefore neither closes its incident nor opens a second one.
 */
@Component
public class IncidentTracker {

    private final IncidentRepository incidents;

    IncidentTracker(IncidentRepository incidents) {
        this.incidents = incidents;
    }

    @Transactional
    public void record(String nodeKey, NodeStatus status, boolean answering, String cause, Instant at) {
        var open = incidents.findFirstByNodeKeyAndEndedAtIsNullOrderByStartedAtDesc(nodeKey);
        if (status == NodeStatus.DOWN && open.isEmpty()) {
            incidents.save(new IncidentEntity(nodeKey, at, cause));
        } else if ((status == NodeStatus.UP || status == NodeStatus.DEGRADED) && answering && open.isPresent()) {
            open.get().end(at);
        }
    }

    /** A node no longer watched (not deployed, nothing to check) cannot stay "down" for ever. */
    @Transactional
    public void endIfOpen(String nodeKey, Instant at) {
        incidents.findFirstByNodeKeyAndEndedAtIsNullOrderByStartedAtDesc(nodeKey).ifPresent(i -> i.end(at));
    }
}
