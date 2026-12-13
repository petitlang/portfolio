package fyi.petitlang.portfolio.profile;

import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** A school as the admin edits it; start and end are years. */
public record AdminEducation(
        @NotBlank @Pattern(regexp = Patterns.ID) String id,
        @NotBlank String school,
        @Valid @NotNull I18nText degree,
        @Valid @NotNull I18nText detail,
        @NotBlank @Pattern(regexp = Patterns.YEAR) String start,
        @NotBlank @Pattern(regexp = Patterns.YEAR) String end) {
}
