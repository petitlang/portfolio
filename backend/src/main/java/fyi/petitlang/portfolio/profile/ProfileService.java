package fyi.petitlang.portfolio.profile;

import fyi.petitlang.portfolio.profile.internal.ProfileMapper;
import fyi.petitlang.portfolio.profile.internal.EducationRepository;
import fyi.petitlang.portfolio.profile.internal.ExperienceRepository;
import fyi.petitlang.portfolio.profile.internal.ProfileRepository;
import fyi.petitlang.portfolio.profile.internal.SkillGroupRepository;
import fyi.petitlang.portfolio.shared.Lang;
import fyi.petitlang.portfolio.shared.NotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reads the person's profile, experiences, education and skills. */
@Service
@Transactional(readOnly = true)
public class ProfileService {

    private final ProfileRepository profiles;
    private final ExperienceRepository experiences;
    private final EducationRepository education;
    private final SkillGroupRepository skills;

    ProfileService(ProfileRepository profiles, ExperienceRepository experiences,
                   EducationRepository education, SkillGroupRepository skills) {
        this.profiles = profiles;
        this.experiences = experiences;
        this.education = education;
        this.skills = skills;
    }

    public ProfilePage page(Lang lang) {
        var profile = profiles.findById(1).orElseThrow(() -> new NotFoundException("No profile has been written yet"));
        return new ProfilePage(
                ProfileMapper.toProfile(profile, lang),
                experiences.findAllByOrderByStartMonthDesc().stream().map(e -> ProfileMapper.toExperience(e, lang)).toList(),
                education.findAllByOrderByStartYearDesc().stream().map(e -> ProfileMapper.toEducation(e, lang)).toList(),
                skills.findAllByOrderBySortOrderAsc().stream().map(s -> ProfileMapper.toSkillGroup(s, lang)).toList());
    }
}
