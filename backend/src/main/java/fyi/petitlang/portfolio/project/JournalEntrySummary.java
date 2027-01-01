package fyi.petitlang.portfolio.project;

import org.jspecify.annotations.Nullable;

/**
 * One step of a project, as its timeline shows it.
 *
 * @param id   unique within its project
 * @param date YYYY-MM-DD or YYYY-MM, or null when it is not known
 */
public record JournalEntrySummary(String id, @Nullable String date, JournalKind kind, String title, String gist) {
}
