package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.project.JournalEntry;
import fyi.petitlang.portfolio.project.JournalEntrySummary;
import fyi.petitlang.portfolio.project.JournalHighlight;
import fyi.petitlang.portfolio.project.JournalKind;
import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Lang;
import org.jspecify.annotations.Nullable;

/** Turns stored journal entries (every language) into the public shapes (one language). */
public final class JournalMapper {

    private JournalMapper() {
    }

    public static JournalEntrySummary toSummary(JournalEntryEntity e, Lang lang) {
        return new JournalEntrySummary(e.entryId, e.entryDate, JournalKind.fromValue(e.kind), e.title.in(lang),
                e.gist.in(lang));
    }

    public static JournalEntry toEntry(JournalEntryEntity e, Lang lang) {
        JournalEntrySummary s = toSummary(e, lang);
        return new JournalEntry(s.id(), s.date(), s.kind(), s.title(), s.gist(),
                e.situation.in(lang),
                in(e.reasoning, lang),
                e.action.in(lang),
                in(e.result, lang),
                in(e.lesson, lang),
                toHighlight(e.highlight, lang),
                e.images.stream()
                        .map(i -> new JournalEntry.JournalImage(i.src(), i.width(), i.height(), i.alt().in(lang),
                                i.caption().in(lang)))
                        .toList(),
                e.links.stream().map(l -> new JournalEntry.JournalLink(l.label().in(lang), l.url())).toList(),
                e.tags);
    }

    private static @Nullable String in(@Nullable I18nText text, Lang lang) {
        return text == null ? null : text.in(lang);
    }

    private static @Nullable JournalHighlight toHighlight(JournalEntryEntity.@Nullable HighlightEntry h, Lang lang) {
        if (h == null) {
            return null;
        }
        String label = h.label().in(lang);
        return h.value() != null
                ? new JournalHighlight.JournalValue(label, h.value().in(lang))
                : new JournalHighlight.JournalChange(label, toFigure(h.before(), lang), toFigure(h.after(), lang));
    }

    private static JournalHighlight.JournalFigure toFigure(JournalEntryEntity.FigureEntry f, Lang lang) {
        return new JournalHighlight.JournalFigure(f.amount(), f.text().in(lang));
    }
}
