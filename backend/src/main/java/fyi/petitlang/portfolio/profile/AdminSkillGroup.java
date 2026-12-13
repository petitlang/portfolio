package fyi.petitlang.portfolio.profile;

import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.List;

/** A group of skills as the admin edits it; items are names, not translated. */
public record AdminSkillGroup(
        @NotBlank @Pattern(regexp = Patterns.ID) String id,
        int sortOrder,
        @Valid @NotNull I18nText name,
        @NotEmpty List<@NotBlank String> items) {
}
