package fyi.petitlang.portfolio.ops;

import java.time.Instant;
import org.jspecify.annotations.Nullable;

/** A period during which a service was down; {@code endedAt} is null while it lasts. */
public record Incident(String nodeId, Instant startedAt, @Nullable Instant endedAt, String cause) {
}
