package fyi.petitlang.portfolio.profile;

import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** An experience as the admin edits it; {@code end} is null while ongoing. */
public record AdminExperience(
        @NotBlank @Pattern(regexp = Patterns.ID) String id,
        @NotBlank String organization,
        @Valid @NotNull I18nText organizationNote,
        @Valid @NotNull I18nText role,
        @Valid @NotNull I18nText location,
        @NotBlank @Pattern(regexp = Patterns.YEAR_MONTH) String start,
        @Nullable @Pattern(regexp = Patterns.YEAR_MONTH) String end,
        @NotEmpty List<@Valid @NotNull I18nText> bullets) {
}
