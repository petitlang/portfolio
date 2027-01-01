package fyi.petitlang.portfolio.project;

import fyi.petitlang.portfolio.project.internal.JournalEntryRepository;
import fyi.petitlang.portfolio.project.internal.JournalMapper;
import fyi.petitlang.portfolio.project.internal.ProjectRepository;
import fyi.petitlang.portfolio.shared.Lang;
import fyi.petitlang.portfolio.shared.NotFoundException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Reads the journals of published projects. For the public API a draft does
 * not exist: it is answered exactly like an entry that was never written.
 */
@Service
@Transactional(readOnly = true)
public class JournalService {

    private final ProjectRepository projects;
    private final JournalEntryRepository entries;

    JournalService(ProjectRepository projects, JournalEntryRepository entries) {
        this.projects = projects;
        this.entries = entries;
    }

    /** The project's published steps in their set order; empty when it has none. */
    public List<JournalEntrySummary> list(String slug, Lang lang) {
        ensurePublished(slug);
        return entries.published(slug).stream().map(e -> JournalMapper.toSummary(e, lang)).toList();
    }

    public JournalEntry entry(String slug, String id, Lang lang) {
        ensurePublished(slug);
        return entries.published(slug, id)
                .map(e -> JournalMapper.toEntry(e, lang))
                .orElseThrow(() -> new NotFoundException("No journal entry '" + id + "' on project '" + slug + "'"));
    }

    private void ensurePublished(String slug) {
        if (projects.findBySlugAndPublishedTrue(slug).isEmpty()) {
            throw new NotFoundException("No published project '" + slug + "'");
        }
    }
}
