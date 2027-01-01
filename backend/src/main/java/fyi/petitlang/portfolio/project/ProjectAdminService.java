package fyi.petitlang.portfolio.project;

import static fyi.petitlang.portfolio.shared.AdminChecks.ensureNew;
import static fyi.petitlang.portfolio.shared.AdminChecks.existing;
import static fyi.petitlang.portfolio.shared.AdminChecks.sameId;

import fyi.petitlang.portfolio.ops.OpsNodes;
import fyi.petitlang.portfolio.project.internal.JournalAdminMapper;
import fyi.petitlang.portfolio.project.internal.JournalEntryRepository;
import fyi.petitlang.portfolio.project.internal.ProjectAdminMapper;
import fyi.petitlang.portfolio.project.internal.ProjectMetricEntity;
import fyi.petitlang.portfolio.project.internal.ProjectMetricRepository;
import fyi.petitlang.portfolio.project.internal.ProjectRepository;
import fyi.petitlang.portfolio.shared.ContentChanged;
import fyi.petitlang.portfolio.shared.NotFoundException;
import java.time.Clock;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** The admin's edits to projects and their metrics; each one announces a content change. */
@Service
@Transactional
public class ProjectAdminService {

    private final ProjectRepository projects;
    private final ProjectMetricRepository metrics;
    private final JournalEntryRepository journal;
    private final OpsNodes opsNodes;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    ProjectAdminService(ProjectRepository projects, ProjectMetricRepository metrics,
                        JournalEntryRepository journal, OpsNodes opsNodes, ApplicationEventPublisher events,
                        Clock clock) {
        this.projects = projects;
        this.metrics = metrics;
        this.journal = journal;
        this.opsNodes = opsNodes;
        this.events = events;
        this.clock = clock;
    }

    /** Every project, published or not, in sortOrder. */
    @Transactional(readOnly = true)
    public List<AdminProject> projects() {
        return projects.findAll(Sort.by("sortOrder")).stream().map(ProjectAdminMapper::toAdmin).toList();
    }

    @Transactional(readOnly = true)
    public AdminProject project(String slug) {
        return ProjectAdminMapper.toAdmin(existing(projects, slug, "project"));
    }

    public AdminProject create(AdminProject created) {
        ensureNew(projects, created.slug(), "project");
        checkRules(created);
        var entity = ProjectAdminMapper.newProject(created.slug());
        ProjectAdminMapper.apply(created, entity);
        projects.save(entity);
        changed();
        return ProjectAdminMapper.toAdmin(entity);
    }

    public AdminProject update(String slug, AdminProject update) {
        sameId(slug, update.slug());
        var entity = existing(projects, slug, "project");
        checkRules(update);
        ProjectAdminMapper.apply(update, entity);
        changed();
        return ProjectAdminMapper.toAdmin(entity);
    }

    /** Deletes the project; the database deletes its metrics and its journal with it. */
    public void delete(String slug) {
        projects.delete(existing(projects, slug, "project"));
        projects.flush();
        changed();
    }

    @Transactional(readOnly = true)
    public List<AdminMetric> metrics(String slug) {
        existing(projects, slug, "project");
        return metrics.findAllByProjectSlugOrderBySortOrderAsc(slug).stream().map(ProjectAdminMapper::toAdmin).toList();
    }

    public AdminMetric createMetric(String slug, AdminMetric created) {
        existing(projects, slug, "project");
        var metric = ProjectAdminMapper.newMetric(slug);
        ProjectAdminMapper.apply(created, metric);
        metrics.save(metric);
        changed();
        return ProjectAdminMapper.toAdmin(metric);
    }

    public AdminMetric updateMetric(String slug, long id, AdminMetric update) {
        var metric = metricOf(slug, id);
        ProjectAdminMapper.apply(update, metric);
        changed();
        return ProjectAdminMapper.toAdmin(metric);
    }

    public void deleteMetric(String slug, long id) {
        metrics.delete(metricOf(slug, id));
        changed();
    }

    private ProjectMetricEntity metricOf(String slug, long id) {
        return metrics.findById(id)
                .filter(m -> ProjectAdminMapper.belongsTo(m, slug))
                .orElseThrow(() -> new NotFoundException("No metric " + id + " on project '" + slug + "'"));
    }

    private void checkRules(AdminProject project) {
        if (project.confidential() && project.repoUrl() != null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "confidential projects must not link a repository");
        }
        if (project.confidential() && journal.findAllByProjectSlugOrderBySortOrderAscIdAsc(project.slug()).stream()
                .anyMatch(JournalAdminMapper::hasLinks)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "its journal has links: remove them before making the project confidential");
        }
        if (project.opsNodeId() != null && !opsNodes.exists(project.opsNodeId())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "no ops node '" + project.opsNodeId() + "'");
        }
    }

    private void changed() {
        events.publishEvent(new ContentChanged("projects", clock.instant()));
    }
}
