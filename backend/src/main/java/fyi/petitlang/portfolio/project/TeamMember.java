package fyi.petitlang.portfolio.project;

import org.jspecify.annotations.Nullable;

/** A teammate, shown only by name or GitHub handle. */
public record TeamMember(String name, @Nullable String githubHandle) {
}
