package fyi.petitlang.portfolio.ops;

import org.jspecify.annotations.Nullable;

/**
 * Mirrors {@code ServiceNode} in frontend/src/lib/content/types.ts.
 *
 * @param description one sentence on what the service does
 */
public record ServiceNode(
        String id,
        String label,
        String sublabel,
        String description,
        NodeKind kind,
        @Nullable String publicUrl,
        Position position,
        NodeStatus status) {
}
