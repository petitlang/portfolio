package fyi.petitlang.portfolio.profile;

import fyi.petitlang.portfolio.shared.Lang;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
class ProfileController {

    private final ProfileService profiles;

    ProfileController(ProfileService profiles) {
        this.profiles = profiles;
    }

    /** The profile, experiences (newest first), education (newest first) and skills, in one language. */
    @GetMapping("/profile")
    ProfilePage profile(@RequestParam(defaultValue = "fr") Lang lang) {
        return profiles.page(lang);
    }
}
