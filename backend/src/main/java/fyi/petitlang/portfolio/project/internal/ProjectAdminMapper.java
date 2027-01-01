package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.project.AdminMetric;
import fyi.petitlang.portfolio.project.AdminProject;
import fyi.petitlang.portfolio.project.Category;
import fyi.petitlang.portfolio.project.DemoAccess;
import fyi.petitlang.portfolio.project.ProjectKind;

/** Between stored projects and what the admin edits: every language, both ways. */
public final class ProjectAdminMapper {

    private ProjectAdminMapper() {
    }

    public static AdminProject toAdmin(ProjectEntity e) {
        return new AdminProject(e.slug, e.sortOrder, e.title, e.tagline, e.period,
                e.categories.stream().map(Category::fromValue).toList(), e.tags,
                ProjectKind.fromValue(e.kind), e.featured, e.demoUrl, DemoAccess.fromValue(e.demoAccess),
                e.opsNodeKey,
                e.role, e.context,
                e.sections.stream().map(s -> new AdminProject.AdminSection(s.heading(), s.paragraphs())).toList(),
                e.screenshots.stream().map(s -> new AdminProject.AdminScreenshot(s.src(), s.alt())).toList(),
                e.repoUrl,
                e.team.stream().map(t -> new AdminProject.AdminTeamMember(t.name(), t.githubHandle())).toList(),
                e.confidential, e.published);
    }

    public static ProjectEntity newProject(String slug) {
        var e = new ProjectEntity();
        e.slug = slug;
        return e;
    }

    public static void apply(AdminProject p, ProjectEntity e) {
        e.sortOrder = p.sortOrder();
        e.title = p.title();
        e.tagline = p.tagline();
        e.period = p.period();
        e.categories = p.categories().stream().map(Category::value).toList();
        e.tags = p.tags();
        e.kind = p.kind().value();
        e.featured = p.featured();
        e.demoUrl = p.demoUrl();
        e.demoAccess = p.demoAccess().value();
        e.opsNodeKey = p.opsNodeId();
        e.role = p.role();
        e.context = p.context();
        e.sections = p.sections().stream()
                .map(s -> new ProjectEntity.SectionEntry(s.heading(), s.paragraphs()))
                .toList();
        e.screenshots = p.screenshots().stream()
                .map(s -> new ProjectEntity.ScreenshotEntry(s.src(), s.alt()))
                .toList();
        e.repoUrl = p.repoUrl();
        e.team = p.team().stream().map(t -> new ProjectEntity.TeamEntry(t.name(), t.githubHandle())).toList();
        e.confidential = p.confidential();
        e.published = p.published();
    }

    public static AdminMetric toAdmin(ProjectMetricEntity m) {
        return new AdminMetric(m.id, m.sortOrder, m.label, m.value);
    }

    public static ProjectMetricEntity newMetric(String projectSlug) {
        var m = new ProjectMetricEntity();
        m.projectSlug = projectSlug;
        return m;
    }

    public static boolean belongsTo(ProjectMetricEntity m, String projectSlug) {
        return m.projectSlug.equals(projectSlug);
    }

    public static void apply(AdminMetric x, ProjectMetricEntity m) {
        m.sortOrder = x.sortOrder();
        m.label = x.label();
        m.value = x.value();
    }
}
