package fyi.petitlang.portfolio.project;

import java.util.List;
import org.jspecify.annotations.Nullable;

/** Mirrors {@code ProjectDetail} in frontend/src/lib/content/types.ts: every summary field, then the details. */
public record ProjectDetail(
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
        @Nullable String opsNodeId,
        String role,
        String context,
        List<Section> sections,
        List<ProjectMetric> metrics,
        List<Screenshot> screenshots,
        @Nullable String repoUrl,
        List<TeamMember> team,
        boolean confidential) {
}
