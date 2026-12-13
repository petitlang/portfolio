package fyi.petitlang.portfolio.profile;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Admin edits of the profile, experiences, education and skills. GET returns exactly what PUT accepts. */
@RestController
@RequestMapping("/api/v1/admin")
class ProfileAdminController {

    private final ProfileAdminService admin;

    ProfileAdminController(ProfileAdminService admin) {
        this.admin = admin;
    }

    @GetMapping("/profile")
    AdminProfile profile() {
        return admin.profile();
    }

    @PutMapping("/profile")
    AdminProfile updateProfile(@Valid @RequestBody AdminProfile profile) {
        return admin.updateProfile(profile);
    }

    @GetMapping("/experiences")
    List<AdminExperience> experiences() {
        return admin.experiences();
    }

    @PostMapping("/experiences")
    @ResponseStatus(HttpStatus.CREATED)
    AdminExperience createExperience(@Valid @RequestBody AdminExperience experience) {
        return admin.createExperience(experience);
    }

    @PutMapping("/experiences/{id}")
    AdminExperience updateExperience(@PathVariable String id, @Valid @RequestBody AdminExperience experience) {
        return admin.updateExperience(id, experience);
    }

    @DeleteMapping("/experiences/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteExperience(@PathVariable String id) {
        admin.deleteExperience(id);
    }

    @GetMapping("/education")
    List<AdminEducation> education() {
        return admin.education();
    }

    @PostMapping("/education")
    @ResponseStatus(HttpStatus.CREATED)
    AdminEducation createEducation(@Valid @RequestBody AdminEducation school) {
        return admin.createEducation(school);
    }

    @PutMapping("/education/{id}")
    AdminEducation updateEducation(@PathVariable String id, @Valid @RequestBody AdminEducation school) {
        return admin.updateEducation(id, school);
    }

    @DeleteMapping("/education/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteEducation(@PathVariable String id) {
        admin.deleteEducation(id);
    }

    @GetMapping("/skills")
    List<AdminSkillGroup> skills() {
        return admin.skills();
    }

    @PostMapping("/skills")
    @ResponseStatus(HttpStatus.CREATED)
    AdminSkillGroup createSkillGroup(@Valid @RequestBody AdminSkillGroup group) {
        return admin.createSkillGroup(group);
    }

    @PutMapping("/skills/{id}")
    AdminSkillGroup updateSkillGroup(@PathVariable String id, @Valid @RequestBody AdminSkillGroup group) {
        return admin.updateSkillGroup(id, group);
    }

    @DeleteMapping("/skills/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteSkillGroup(@PathVariable String id) {
        admin.deleteSkillGroup(id);
    }
}
