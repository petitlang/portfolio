package fyi.petitlang.portfolio.profile;

import java.util.List;

/** Mirrors {@code SkillGroup} in frontend/src/lib/content/types.ts. */
public record SkillGroup(String id, String name, List<String> items) {
}
