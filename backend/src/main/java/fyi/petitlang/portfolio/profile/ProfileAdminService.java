package fyi.petitlang.portfolio.profile;

import fyi.petitlang.portfolio.profile.internal.EducationRepository;
import fyi.petitlang.portfolio.profile.internal.ExperienceRepository;
import fyi.petitlang.portfolio.profile.internal.ProfileAdminMapper;
import fyi.petitlang.portfolio.profile.internal.ProfileRepository;
import fyi.petitlang.portfolio.profile.internal.SkillGroupRepository;
import fyi.petitlang.portfolio.shared.ContentChanged;
import fyi.petitlang.portfolio.shared.NotFoundException;
import java.time.Clock;
import java.util.List;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** The admin's edits to the profile, experiences, education and skills; each one announces a content change. */
@Service
@Transactional
public class ProfileAdminService {

    private final ProfileRepository profiles;
    private final ExperienceRepository experiences;
    private final EducationRepository education;
    private final SkillGroupRepository skills;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    ProfileAdminService(ProfileRepository profiles, ExperienceRepository experiences, EducationRepository education,
                        SkillGroupRepository skills, ApplicationEventPublisher events, Clock clock) {
        this.profiles = profiles;
        this.experiences = experiences;
        this.education = education;
        this.skills = skills;
        this.events = events;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public AdminProfile profile() {
        return ProfileAdminMapper.toAdmin(profiles.findById(1).orElseThrow(() -> new NotFoundException("No profile yet")));
    }

    public AdminProfile updateProfile(AdminProfile update) {
        var entity = profiles.findById(1).orElseThrow(() -> new NotFoundException("No profile yet"));
        ProfileAdminMapper.apply(update, entity);
        changed();
        return ProfileAdminMapper.toAdmin(entity);
    }

    @Transactional(readOnly = true)
    public List<AdminExperience> experiences() {
        return experiences.findAllByOrderByStartMonthDesc().stream().map(ProfileAdminMapper::toAdmin).toList();
    }

    public AdminExperience createExperience(AdminExperience created) {
        ensureNew(experiences, created.id(), "experience");
        var entity = ProfileAdminMapper.newExperience(created.id());
        ProfileAdminMapper.apply(created, entity);
        experiences.save(entity);
        changed();
        return ProfileAdminMapper.toAdmin(entity);
    }

    public AdminExperience updateExperience(String id, AdminExperience update) {
        sameId(id, update.id());
        var entity = existing(experiences, id, "experience");
        ProfileAdminMapper.apply(update, entity);
        changed();
        return ProfileAdminMapper.toAdmin(entity);
    }

    public void deleteExperience(String id) {
        experiences.delete(existing(experiences, id, "experience"));
        changed();
    }

    @Transactional(readOnly = true)
    public List<AdminEducation> education() {
        return education.findAllByOrderByStartYearDesc().stream().map(ProfileAdminMapper::toAdmin).toList();
    }

    public AdminEducation createEducation(AdminEducation created) {
        ensureNew(education, created.id(), "school");
        var entity = ProfileAdminMapper.newEducation(created.id());
        ProfileAdminMapper.apply(created, entity);
        education.save(entity);
        changed();
        return ProfileAdminMapper.toAdmin(entity);
    }

    public AdminEducation updateEducation(String id, AdminEducation update) {
        sameId(id, update.id());
        var entity = existing(education, id, "school");
        ProfileAdminMapper.apply(update, entity);
        changed();
        return ProfileAdminMapper.toAdmin(entity);
    }

    public void deleteEducation(String id) {
        education.delete(existing(education, id, "school"));
        changed();
    }

    @Transactional(readOnly = true)
    public List<AdminSkillGroup> skills() {
        return skills.findAllByOrderBySortOrderAsc().stream().map(ProfileAdminMapper::toAdmin).toList();
    }

    public AdminSkillGroup createSkillGroup(AdminSkillGroup created) {
        ensureNew(skills, created.id(), "skill group");
        var entity = ProfileAdminMapper.newSkillGroup(created.id());
        ProfileAdminMapper.apply(created, entity);
        skills.save(entity);
        changed();
        return ProfileAdminMapper.toAdmin(entity);
    }

    public AdminSkillGroup updateSkillGroup(String id, AdminSkillGroup update) {
        sameId(id, update.id());
        var entity = existing(skills, id, "skill group");
        ProfileAdminMapper.apply(update, entity);
        changed();
        return ProfileAdminMapper.toAdmin(entity);
    }

    public void deleteSkillGroup(String id) {
        skills.delete(existing(skills, id, "skill group"));
        changed();
    }

    private void changed() {
        events.publishEvent(new ContentChanged("profile", clock.instant()));
    }

    static <E> E existing(JpaRepository<E, String> repository, String id, String what) {
        return repository.findById(id).orElseThrow(() -> new NotFoundException("No " + what + " '" + id + "'"));
    }

    static void ensureNew(JpaRepository<?, String> repository, String id, String what) {
        if (repository.existsById(id)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "a " + what + " '" + id + "' already exists");
        }
    }

    static void sameId(String inUrl, String inBody) {
        if (!inUrl.equals(inBody)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "the id cannot change: it must match the URL");
        }
    }
}
