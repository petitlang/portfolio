package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.project.Category;
import fyi.petitlang.portfolio.project.DemoAccess;
import fyi.petitlang.portfolio.project.ProjectDetail;
import fyi.petitlang.portfolio.project.ProjectKind;
import fyi.petitlang.portfolio.project.ProjectMetric;
import fyi.petitlang.portfolio.project.ProjectSummary;
import fyi.petitlang.portfolio.project.Screenshot;
import fyi.petitlang.portfolio.project.Section;
import fyi.petitlang.portfolio.project.TeamMember;
import fyi.petitlang.portfolio.shared.Lang;
import java.util.List;

/** Turns stored projects (every language) into the public shapes (one language). */
public final class ProjectMapper {

    private ProjectMapper() {
    }

    public static boolean hasCategory(ProjectEntity e, Category category) {
        return e.categories.contains(category.value());
    }

    public static ProjectSummary toSummary(ProjectEntity e, Lang lang) {
        return new ProjectSummary(
                e.slug,
                e.title.in(lang),
                e.tagline.in(lang),
                e.period.in(lang),
                e.categories.stream().map(Category::fromValue).toList(),
                e.tags,
                ProjectKind.fromValue(e.kind),
                e.featured,
                e.demoUrl,
                DemoAccess.fromValue(e.demoAccess),
                e.opsNodeKey);
    }

    public static ProjectDetail toDetail(ProjectEntity e, List<ProjectMetricEntity> metrics, Lang lang) {
        ProjectSummary s = toSummary(e, lang);
        return new ProjectDetail(
                s.slug(), s.title(), s.tagline(), s.period(), s.categories(), s.tags(), s.kind(), s.featured(),
                s.demoUrl(),
                s.demoAccess(),
                s.opsNodeId(),
                e.role.in(lang),
                e.context.in(lang),
                e.sections.stream()
                        .map(sec -> new Section(sec.heading().in(lang),
                                sec.paragraphs().stream().map(p -> p.in(lang)).toList()))
                        .toList(),
                metrics.stream().map(m -> new ProjectMetric(m.label.in(lang), m.value.in(lang))).toList(),
                e.screenshots.stream().map(shot -> new Screenshot(shot.src(), shot.alt().in(lang))).toList(),
                e.repoUrl,
                e.team.stream().map(t -> new TeamMember(t.name(), t.githubHandle())).toList(),
                e.confidential);
    }
}
