package fyi.petitlang.portfolio.profile.internal;

import fyi.petitlang.portfolio.profile.AdminEducation;
import fyi.petitlang.portfolio.profile.AdminExperience;
import fyi.petitlang.portfolio.profile.AdminProfile;
import fyi.petitlang.portfolio.profile.AdminSkillGroup;

/** Between stored rows and what the admin edits: every language, both ways. */
public final class ProfileAdminMapper {

    private ProfileAdminMapper() {
    }

    public static AdminProfile toAdmin(ProfileEntity e) {
        return new AdminProfile(e.fullName, e.headline, e.about, e.location, e.openTo, e.email, e.phone,
                e.linkedinUrl, e.githubUrl,
                e.photoSrc == null || e.photoAlt == null ? null : new AdminProfile.AdminPhoto(e.photoSrc, e.photoAlt),
                e.languages.stream().map(l -> new AdminProfile.AdminLanguage(l.name(), l.level())).toList());
    }

    public static void apply(AdminProfile p, ProfileEntity e) {
        e.fullName = p.fullName();
        e.headline = p.headline();
        e.about = p.about();
        e.location = p.location();
        e.openTo = p.openTo();
        e.email = p.email();
        e.phone = p.phone();
        e.linkedinUrl = p.linkedinUrl();
        e.githubUrl = p.githubUrl();
        e.photoSrc = p.photo() == null ? null : p.photo().src();
        e.photoAlt = p.photo() == null ? null : p.photo().alt();
        e.languages = p.languages().stream()
                .map(l -> new ProfileEntity.LanguageEntry(l.name(), l.level()))
                .toList();
    }

    public static AdminExperience toAdmin(ExperienceEntity e) {
        return new AdminExperience(e.id, e.organization, e.organizationNote, e.role, e.location, e.startMonth,
                e.endMonth, e.bullets);
    }

    public static ExperienceEntity newExperience(String id) {
        var e = new ExperienceEntity();
        e.id = id;
        return e;
    }

    public static void apply(AdminExperience x, ExperienceEntity e) {
        e.organization = x.organization();
        e.organizationNote = x.organizationNote();
        e.role = x.role();
        e.location = x.location();
        e.startMonth = x.start();
        e.endMonth = x.end();
        e.bullets = x.bullets();
    }

    public static AdminEducation toAdmin(EducationEntity e) {
        return new AdminEducation(e.id, e.school, e.degree, e.detail, e.startYear, e.endYear);
    }

    public static EducationEntity newEducation(String id) {
        var e = new EducationEntity();
        e.id = id;
        return e;
    }

    public static void apply(AdminEducation x, EducationEntity e) {
        e.school = x.school();
        e.degree = x.degree();
        e.detail = x.detail();
        e.startYear = x.start();
        e.endYear = x.end();
    }

    public static AdminSkillGroup toAdmin(SkillGroupEntity e) {
        return new AdminSkillGroup(e.id, e.sortOrder, e.name, e.items);
    }

    public static SkillGroupEntity newSkillGroup(String id) {
        var e = new SkillGroupEntity();
        e.id = id;
        return e;
    }

    public static void apply(AdminSkillGroup x, SkillGroupEntity e) {
        e.sortOrder = x.sortOrder();
        e.name = x.name();
        e.items = x.items();
    }
}
