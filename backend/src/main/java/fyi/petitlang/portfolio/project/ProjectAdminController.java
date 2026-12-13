package fyi.petitlang.portfolio.project;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Admin edits of projects and their metrics. GET returns exactly what PUT accepts. */
@RestController
@RequestMapping("/api/v1/admin/projects")
class ProjectAdminController {

    private final ProjectAdminService admin;

    ProjectAdminController(ProjectAdminService admin) {
        this.admin = admin;
    }

    @GetMapping
    List<AdminProject> projects() {
        return admin.projects();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    AdminProject create(@Valid @RequestBody AdminProject project) {
        return admin.create(project);
    }

    @GetMapping("/{slug}")
    AdminProject project(@PathVariable String slug) {
        return admin.project(slug);
    }

    @PutMapping("/{slug}")
    AdminProject update(@PathVariable String slug, @Valid @RequestBody AdminProject project) {
        return admin.update(slug, project);
    }

    @DeleteMapping("/{slug}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable String slug) {
        admin.delete(slug);
    }

    @GetMapping("/{slug}/metrics")
    List<AdminMetric> metrics(@PathVariable String slug) {
        return admin.metrics(slug);
    }

    @PostMapping("/{slug}/metrics")
    @ResponseStatus(HttpStatus.CREATED)
    AdminMetric createMetric(@PathVariable String slug, @Valid @RequestBody AdminMetric metric) {
        return admin.createMetric(slug, metric);
    }

    @PutMapping("/{slug}/metrics/{id}")
    AdminMetric updateMetric(@PathVariable String slug, @PathVariable long id, @Valid @RequestBody AdminMetric metric) {
        return admin.updateMetric(slug, id, metric);
    }

    @DeleteMapping("/{slug}/metrics/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteMetric(@PathVariable String slug, @PathVariable long id) {
        admin.deleteMetric(slug, id);
    }
}
