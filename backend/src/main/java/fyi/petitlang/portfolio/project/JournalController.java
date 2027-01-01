package fyi.petitlang.portfolio.project;

import fyi.petitlang.portfolio.shared.Lang;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** A project's journal: its timeline, and the whole story of one step. */
@RestController
@RequestMapping("/api/v1/projects/{slug}/journal")
class JournalController {

    private final JournalService journal;

    JournalController(JournalService journal) {
        this.journal = journal;
    }

    /** The published steps in their set order, one sentence each. */
    @GetMapping
    List<JournalEntrySummary> list(@PathVariable String slug, @RequestParam(defaultValue = "fr") Lang lang) {
        return journal.list(slug, lang);
    }

    /** One published step; 404 if it does not exist or is a draft. */
    @GetMapping("/{entry}")
    JournalEntry entry(@PathVariable String slug, @PathVariable String entry,
                       @RequestParam(defaultValue = "fr") Lang lang) {
        return journal.entry(slug, entry, lang);
    }
}
