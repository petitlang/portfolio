package fyi.petitlang.portfolio.project;

import com.fasterxml.jackson.annotation.JsonInclude;
import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;
import org.jspecify.annotations.Nullable;

/**
 * A journal entry as the admin edits it: an item of frontend/content/journal.json
 * without its project, plus whether it is published. A new entry may leave the
 * status out and is then a draft; an update must say it.
 */
public record AdminJournalEntry(
        @NotBlank @Pattern(regexp = Patterns.DASHED_WORDS) String id,
        int sortOrder,
        @Nullable @Pattern(regexp = Patterns.DAY_OR_MONTH) String date,
        @NotNull JournalKind kind,
        @Valid @NotNull I18nText title,
        @Valid @NotNull I18nText gist,
        @Valid @NotNull I18nText situation,
        @Nullable @Valid I18nText reasoning,
        @Valid @NotNull I18nText action,
        @Nullable @Valid I18nText result,
        @Nullable @Valid I18nText lesson,
        @Nullable @Valid AdminHighlight highlight,
        @NotNull @Size(max = 2) List<@Valid @NotNull AdminImage> images,
        @NotNull List<@Valid @NotNull AdminLink> links,
        @NotNull List<@NotBlank String> tags,
        @Nullable JournalStatus status) {

    /** Either a value, or before and after; what does not apply is left out, as in the file. */
    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record AdminHighlight(@Valid @NotNull I18nText label, @Nullable @Valid I18nText value,
                                 @Nullable @Valid AdminFigure before, @Nullable @Valid AdminFigure after) {
    }

    public record AdminFigure(@NotNull @PositiveOrZero BigDecimal amount, @Valid @NotNull I18nText text) {
    }

    public record AdminImage(@NotNull @Pattern(regexp = Patterns.SITE_PATH_OR_HTTPS_URL) String src,
                             @Positive int width, @Positive int height,
                             @Valid @NotNull I18nText alt, @Valid @NotNull I18nText caption) {
    }

    public record AdminLink(@Valid @NotNull I18nText label, @NotNull @Pattern(regexp = Patterns.HTTPS_URL) String url) {
    }
}
