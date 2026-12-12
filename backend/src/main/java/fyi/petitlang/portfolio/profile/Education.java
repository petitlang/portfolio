package fyi.petitlang.portfolio.profile;

/** Mirrors {@code Education} in frontend/src/lib/content/types.ts; start and end are years. */
public record Education(String id, String school, String degree, String detail, String start, String end) {
}
