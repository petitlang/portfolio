package fyi.petitlang.portfolio.profile;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * Mirrors {@code Experience} in frontend/src/lib/content/types.ts.
 *
 * @param start YYYY-MM
 * @param end   YYYY-MM, or null while ongoing
 */
public record Experience(
        String id,
        String organization,
        String organizationNote,
        String role,
        String location,
        String start,
        @Nullable String end,
        List<String> bullets) {
}
