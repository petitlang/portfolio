package fyi.petitlang.portfolio.project;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * Mirrors {@code ProjectSummary} in frontend/src/lib/content/types.ts.
 *
 * @param demoUrl    absolute URL, or an in-site path starting with "/"
 * @param demoAccess whether visitors can open the demo, or must ask for access first
 */
public record ProjectSummary(
        String slug,
        String title,
        String tagline,
        String period,
        List<Category> categories,
        List<String> tags,
        ProjectKind kind,
        boolean featured,
        @Nullable String demoUrl,
        DemoAccess demoAccess,
        @Nullable String opsNodeId) {
}
