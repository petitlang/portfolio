package fyi.petitlang.portfolio.ops;

import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

/** A connection of the ops diagram as the admin edits it. */
public record AdminEdge(
        @NotBlank @Pattern(regexp = Patterns.ID) String id,
        int sortOrder,
        @NotBlank String source,
        @NotBlank String target,
        @Valid @NotNull I18nText label) {
}
