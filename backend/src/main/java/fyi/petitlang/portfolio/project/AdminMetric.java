package fyi.petitlang.portfolio.project;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import org.jspecify.annotations.Nullable;

/** A headline number of a project; {@code id} is null until it is created. */
public record AdminMetric(@Nullable Long id, int sortOrder, @Valid @NotNull I18nText label,
                          @Valid @NotNull I18nText value) {
}
