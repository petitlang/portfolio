package fyi.petitlang.portfolio.project;

import static fyi.petitlang.portfolio.shared.AdminChecks.existing;
import static fyi.petitlang.portfolio.shared.AdminChecks.sameId;

import fyi.petitlang.portfolio.project.internal.JournalAdminMapper;
import fyi.petitlang.portfolio.project.internal.JournalEntryEntity;
import fyi.petitlang.portfolio.project.internal.JournalEntryRepository;
import fyi.petitlang.portfolio.project.internal.ProjectAdminMapper;
import fyi.petitlang.portfolio.project.internal.ProjectRepository;
import fyi.petitlang.portfolio.shared.ContentChanged;
import fyi.petitlang.portfolio.shared.NotFoundException;
import java.time.Clock;
import java.time.DateTimeException;
import java.time.LocalDate;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * The admin's edits to the projects' journals. Only an edit that visitors can
 * see announces a content change: writing drafts never rebuilds the site.
 */
@Service
@Transactional
public class JournalAdminService {

    private final ProjectRepository projects;
    private final JournalEntryRepository entries;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    JournalAdminService(ProjectRepository projects, JournalEntryRepository entries, ApplicationEventPublisher events,
                        Clock clock) {
        this.projects = projects;
        this.entries = entries;
        this.events = events;
        this.clock = clock;
    }

    /** Every step of the project, drafts included, in its set order. */
    @Transactional(readOnly = true)
    public List<AdminJournalEntry> entries(String slug) {
        project(slug);
        return entries.findAllByProjectSlugOrderBySortOrderAscIdAsc(slug).stream().map(JournalAdminMapper::toAdmin)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminJournalEntry entry(String slug, String id) {
        return JournalAdminMapper.toAdmin(entryOf(slug, id));
    }

    public AdminJournalEntry create(String slug, AdminJournalEntry created) {
        var project = project(slug);
        if (entries.findByProjectSlugAndEntryId(slug, created.id()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "a journal entry '" + created.id() + "' already exists on project '" + slug + "'");
        }
        checkRules(project, created);
        var entry = JournalAdminMapper.newEntry(slug, created.id());
        JournalAdminMapper.apply(created, entry);
        entries.save(entry);
        announce(project, JournalAdminMapper.isPublished(entry));
        return JournalAdminMapper.toAdmin(entry);
    }

    public AdminJournalEntry update(String slug, String id, AdminJournalEntry update) {
        sameId(id, update.id());
        var project = project(slug);
        var entry = entryOf(slug, id);
        if (update.status() == null) {
            throw refused("status must be draft or published");
        }
        checkRules(project, update);
        boolean wasPublished = JournalAdminMapper.isPublished(entry);
        JournalAdminMapper.apply(update, entry);
        announce(project, wasPublished || JournalAdminMapper.isPublished(entry));
        return JournalAdminMapper.toAdmin(entry);
    }

    public void delete(String slug, String id) {
        var project = project(slug);
        var entry = entryOf(slug, id);
        entries.delete(entry);
        announce(project, JournalAdminMapper.isPublished(entry));
    }

    private AdminProject project(String slug) {
        return ProjectAdminMapper.toAdmin(existing(projects, slug, "project"));
    }

    private JournalEntryEntity entryOf(String slug, String id) {
        return entries.findByProjectSlugAndEntryId(slug, id)
                .orElseThrow(() -> new NotFoundException("No journal entry '" + id + "' on project '" + slug + "'"));
    }

    private static void checkRules(AdminProject project, AdminJournalEntry entry) {
        if (project.confidential() && !entry.links().isEmpty()) {
            throw refused("the journal of a confidential project must not link anything");
        }
        var highlight = entry.highlight();
        if (highlight != null) {
            boolean value = highlight.value() != null && highlight.before() == null && highlight.after() == null;
            boolean change = highlight.value() == null && highlight.before() != null && highlight.after() != null;
            if (!value && !change) {
                throw refused("highlight needs either a value, or both before and after");
            }
        }
        if (entry.date() != null && entry.date().length() > "YYYY-MM".length() && !isADay(entry.date())) {
            throw refused("date: there is no day " + entry.date());
        }
    }

    private static boolean isADay(String date) {
        try {
            LocalDate.parse(date);
            return true;
        } catch (DateTimeException e) {
            return false;
        }
    }

    private static ResponseStatusException refused(String why) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, why);
    }

    private void announce(AdminProject project, boolean entryIsOrWasPublished) {
        if (project.published() && entryIsOrWasPublished) {
            events.publishEvent(new ContentChanged("projects", clock.instant()));
        }
    }
}
