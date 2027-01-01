package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.project.AdminJournalEntry;
import fyi.petitlang.portfolio.project.JournalKind;
import fyi.petitlang.portfolio.project.JournalStatus;
import org.jspecify.annotations.Nullable;

/** Between stored journal entries and what the admin edits: every language, both ways. */
public final class JournalAdminMapper {

    private JournalAdminMapper() {
    }

    public static AdminJournalEntry toAdmin(JournalEntryEntity e) {
        return new AdminJournalEntry(e.entryId, e.sortOrder, e.entryDate, JournalKind.fromValue(e.kind), e.title,
                e.gist, e.situation, e.reasoning, e.action, e.result, e.lesson,
                toAdmin(e.highlight),
                e.images.stream()
                        .map(i -> new AdminJournalEntry.AdminImage(i.src(), i.width(), i.height(), i.alt(), i.caption()))
                        .toList(),
                e.links.stream().map(l -> new AdminJournalEntry.AdminLink(l.label(), l.url())).toList(),
                e.tags,
                JournalStatus.fromValue(e.status));
    }

    /** A new entry: a draft until the admin says otherwise. */
    public static JournalEntryEntity newEntry(String projectSlug, String id) {
        var e = new JournalEntryEntity();
        e.projectSlug = projectSlug;
        e.entryId = id;
        e.status = JournalStatus.DRAFT.value();
        return e;
    }

    public static void apply(AdminJournalEntry x, JournalEntryEntity e) {
        e.sortOrder = x.sortOrder();
        e.entryDate = x.date();
        e.kind = x.kind().value();
        e.title = x.title();
        e.gist = x.gist();
        e.situation = x.situation();
        e.reasoning = x.reasoning();
        e.action = x.action();
        e.result = x.result();
        e.lesson = x.lesson();
        e.highlight = toStored(x.highlight());
        e.images = x.images().stream()
                .map(i -> new JournalEntryEntity.ImageEntry(i.src(), i.width(), i.height(), i.alt(), i.caption()))
                .toList();
        e.links = x.links().stream().map(l -> new JournalEntryEntity.LinkEntry(l.label(), l.url())).toList();
        e.tags = x.tags();
        if (x.status() != null) {
            e.status = x.status().value();
        }
    }

    public static boolean isPublished(JournalEntryEntity e) {
        return e.status.equals(JournalStatus.PUBLISHED.value());
    }

    public static boolean hasLinks(JournalEntryEntity e) {
        return !e.links.isEmpty();
    }

    private static AdminJournalEntry.@Nullable AdminHighlight toAdmin(JournalEntryEntity.@Nullable HighlightEntry h) {
        return h == null ? null
                : new AdminJournalEntry.AdminHighlight(h.label(), h.value(), toAdmin(h.before()), toAdmin(h.after()));
    }

    private static AdminJournalEntry.@Nullable AdminFigure toAdmin(JournalEntryEntity.@Nullable FigureEntry f) {
        return f == null ? null : new AdminJournalEntry.AdminFigure(f.amount(), f.text());
    }

    private static JournalEntryEntity.@Nullable HighlightEntry toStored(AdminJournalEntry.@Nullable AdminHighlight h) {
        return h == null ? null
                : new JournalEntryEntity.HighlightEntry(h.label(), h.value(), toStored(h.before()), toStored(h.after()));
    }

    private static JournalEntryEntity.@Nullable FigureEntry toStored(AdminJournalEntry.@Nullable AdminFigure f) {
        return f == null ? null : new JournalEntryEntity.FigureEntry(f.amount(), f.text());
    }
}
