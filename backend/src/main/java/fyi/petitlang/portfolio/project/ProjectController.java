package fyi.petitlang.portfolio.project;

import fyi.petitlang.portfolio.shared.Lang;
import java.beans.PropertyEditorSupport;
import java.util.List;
import org.springframework.web.bind.WebDataBinder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.InitBinder;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/projects")
class ProjectController {

    private final ProjectService projects;

    ProjectController(ProjectService projects) {
        this.projects = projects;
    }

    /** Only the exact lower-case category names; see LangBinding for why this is an editor. */
    @InitBinder
    void registerCategoryEditor(WebDataBinder binder) {
        binder.registerCustomEditor(Category.class, new PropertyEditorSupport() {
            @Override
            public void setAsText(String text) {
                setValue(Category.fromValue(text));
            }
        });
    }

    /** Published projects in their set order, optionally of one category. */
    @GetMapping
    // category may be null; it carries no @Nullable because springdoc would then
    // make the shared Category schema nullable for every project's categories.
    List<ProjectSummary> list(@RequestParam(defaultValue = "fr") Lang lang,
                              @RequestParam(required = false) Category category) {
        return projects.list(lang, category);
    }

    /** One published project; 404 if it does not exist or is not published. */
    @GetMapping("/{slug}")
    ProjectDetail detail(@PathVariable String slug, @RequestParam(defaultValue = "fr") Lang lang) {
        return projects.detail(slug, lang);
    }
}
