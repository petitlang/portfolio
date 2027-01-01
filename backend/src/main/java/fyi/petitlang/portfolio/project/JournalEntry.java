package fyi.petitlang.portfolio.project;

import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * The whole story of one step: every summary field, then the details. Mirrors
 * {@code JournalEntry} in frontend/src/lib/content/types.ts; what is not known is null.
 */
public record JournalEntry(
        String id,
        @Nullable String date,
        JournalKind kind,
        String title,
        String gist,
        String situation,
        @Nullable String reasoning,
        String action,
        @Nullable String result,
        @Nullable String lesson,
        @Nullable JournalHighlight highlight,
        List<JournalImage> images,
        List<JournalLink> links,
        List<String> tags) {

    public record JournalImage(String src, int width, int height, String alt, String caption) {
    }

    public record JournalLink(String label, String url) {
    }
}
