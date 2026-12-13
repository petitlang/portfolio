package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.NodeStatus;
import java.time.Instant;
import java.util.Map;

/** The status of every node after the latest monitoring round, shared by every visitor. */
public record StatusSnapshot(Instant checkedAt, Map<String, NodeStatus> statuses) {
}
