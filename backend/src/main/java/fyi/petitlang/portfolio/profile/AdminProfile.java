package fyi.petitlang.portfolio.profile;

import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** The profile as the admin edits it: every translatable field in fr, en and zh. */
public record AdminProfile(
        @NotBlank String fullName,
        @Valid @NotNull I18nText headline,
        @Valid @NotNull I18nText about,
        @Valid @NotNull I18nText location,
        @Valid @NotNull I18nText openTo,
        @NotBlank @Email String email,
        @NotBlank String phone,
        @NotBlank @Pattern(regexp = Patterns.HTTPS_URL) String linkedinUrl,
        @NotBlank @Pattern(regexp = Patterns.HTTPS_URL) String githubUrl,
        @Valid @Nullable AdminPhoto photo,
        @NotEmpty List<@Valid @NotNull AdminLanguage> languages) {

    public record AdminPhoto(@NotBlank @Pattern(regexp = Patterns.SITE_PATH) String src,
                             @Valid @NotNull I18nText alt) {
    }

    public record AdminLanguage(@Valid @NotNull I18nText name, @Valid @NotNull I18nText level) {
    }
}
