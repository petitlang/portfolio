package fyi.petitlang.portfolio.ops;

import java.time.Instant;
import java.util.List;

/** The status of every service after the latest monitoring round. */
public record OpsStatus(Instant checkedAt, List<NodeStatusEntry> nodes) {
}
