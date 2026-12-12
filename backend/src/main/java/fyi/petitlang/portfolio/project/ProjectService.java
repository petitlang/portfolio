package fyi.petitlang.portfolio.project;

import fyi.petitlang.portfolio.project.internal.ProjectMapper;
import fyi.petitlang.portfolio.project.internal.ProjectMetricRepository;
import fyi.petitlang.portfolio.project.internal.ProjectRepository;
import fyi.petitlang.portfolio.shared.Lang;
import fyi.petitlang.portfolio.shared.NotFoundException;
import java.util.List;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reads published projects. Unpublished projects do not exist for the public API. */
@Service
@Transactional(readOnly = true)
public class ProjectService {

    private final ProjectRepository projects;
    private final ProjectMetricRepository metrics;

    ProjectService(ProjectRepository projects, ProjectMetricRepository metrics) {
        this.projects = projects;
        this.metrics = metrics;
    }

    /** Published projects in sortOrder, optionally only those of one category. */
    public List<ProjectSummary> list(Lang lang, @Nullable Category category) {
        return projects.findAllByPublishedTrueOrderBySortOrderAsc().stream()
                .filter(p -> category == null || ProjectMapper.hasCategory(p, category))
                .map(p -> ProjectMapper.toSummary(p, lang))
                .toList();
    }

    public ProjectDetail detail(String slug, Lang lang) {
        var project = projects.findBySlugAndPublishedTrue(slug)
                .orElseThrow(() -> new NotFoundException("No published project '" + slug + "'"));
        return ProjectMapper.toDetail(project, metrics.findAllByProjectSlugOrderBySortOrderAsc(slug), lang);
    }

    public List<String> publishedSlugs() {
        return projects.findAllByPublishedTrueOrderBySortOrderAsc().stream()
                .map(p -> ProjectMapper.toSummary(p, Lang.EN).slug())
                .toList();
    }
}
