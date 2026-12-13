package fyi.petitlang.portfolio.profile;

import java.util.List;

/** Everything the home page and the CV page need about the person, in one language. */
public record ProfilePage(
        Profile profile,
        List<Experience> experiences,
        List<Education> education,
        List<SkillGroup> skills) {
}
