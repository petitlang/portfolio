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

/** Admin edits of a project's journal. GET returns exactly what PUT accepts. */
@RestController
@RequestMapping("/api/v1/admin/projects/{slug}/journal")
class JournalAdminController {

    private final JournalAdminService journal;

    JournalAdminController(JournalAdminService journal) {
        this.journal = journal;
    }

    @GetMapping
    List<AdminJournalEntry> entries(@PathVariable String slug) {
        return journal.entries(slug);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    AdminJournalEntry create(@PathVariable String slug, @Valid @RequestBody AdminJournalEntry entry) {
        return journal.create(slug, entry);
    }

    @GetMapping("/{entry}")
    AdminJournalEntry entry(@PathVariable String slug, @PathVariable String entry) {
        return journal.entry(slug, entry);
    }

    @PutMapping("/{entry}")
    AdminJournalEntry update(@PathVariable String slug, @PathVariable String entry,
                             @Valid @RequestBody AdminJournalEntry update) {
        return journal.update(slug, entry, update);
    }

    @DeleteMapping("/{entry}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void delete(@PathVariable String slug, @PathVariable String entry) {
        journal.delete(slug, entry);
    }
}
