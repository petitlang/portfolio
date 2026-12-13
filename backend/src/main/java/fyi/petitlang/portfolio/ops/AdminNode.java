package fyi.petitlang.portfolio.ops;

import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import org.jspecify.annotations.Nullable;

/**
 * A service of the ops diagram as the admin edits it: the public fields plus
 * the container to watch and whether it is deployed. Only the admin API shows these two.
 */
public record AdminNode(
        @NotBlank @Pattern(regexp = Patterns.ID) String id,
        int sortOrder,
        @Valid @NotNull I18nText label,
        @Valid @NotNull I18nText sublabel,
        @Valid @NotNull I18nText description,
        @NotNull NodeKind kind,
        @Nullable @Pattern(regexp = Patterns.HTTPS_URL) String publicUrl,
        @NotNull Position position,
        @Nullable @Pattern(regexp = "^[a-zA-Z0-9][a-zA-Z0-9_.-]*$") String containerName,
        boolean deployed) {
}
