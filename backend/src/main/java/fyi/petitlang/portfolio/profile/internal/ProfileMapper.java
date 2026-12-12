package fyi.petitlang.portfolio.profile.internal;

import fyi.petitlang.portfolio.profile.Education;
import fyi.petitlang.portfolio.profile.Experience;
import fyi.petitlang.portfolio.profile.Photo;
import fyi.petitlang.portfolio.profile.Profile;
import fyi.petitlang.portfolio.profile.SkillGroup;
import fyi.petitlang.portfolio.profile.SpokenLanguage;
import fyi.petitlang.portfolio.shared.Lang;

/** Turns stored rows (every language) into the public shapes (one language). */
public final class ProfileMapper {

    private ProfileMapper() {
    }

    public static Profile toProfile(ProfileEntity e, Lang lang) {
        Photo photo = e.photoSrc == null || e.photoAlt == null ? null : new Photo(e.photoSrc, e.photoAlt.in(lang));
        return new Profile(
                e.fullName,
                e.headline.in(lang),
                e.about.in(lang),
                e.location.in(lang),
                e.openTo.in(lang),
                e.email,
                e.phone,
                e.linkedinUrl,
                e.githubUrl,
                photo,
                e.languages.stream()
                        .map(l -> new SpokenLanguage(l.name().in(lang), l.level().in(lang)))
                        .toList());
    }

    public static Experience toExperience(ExperienceEntity e, Lang lang) {
        return new Experience(
                e.id,
                e.organization,
                e.organizationNote.in(lang),
                e.role.in(lang),
                e.location.in(lang),
                e.startMonth,
                e.endMonth,
                e.bullets.stream().map(b -> b.in(lang)).toList());
    }

    public static Education toEducation(EducationEntity e, Lang lang) {
        return new Education(e.id, e.school, e.degree.in(lang), e.detail.in(lang), e.startYear, e.endYear);
    }

    public static SkillGroup toSkillGroup(SkillGroupEntity e, Lang lang) {
        return new SkillGroup(e.id, e.name.in(lang), e.items);
    }
}
