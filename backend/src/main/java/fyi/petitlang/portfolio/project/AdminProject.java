package fyi.petitlang.portfolio.project;

import fyi.petitlang.portfolio.shared.I18nText;
import fyi.petitlang.portfolio.shared.Patterns;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;
import org.jspecify.annotations.Nullable;

/** A project as the admin edits it: the fixture shape without metrics, plus whether it is published. */
public record AdminProject(
        @NotBlank @Pattern(regexp = Patterns.ID) String slug,
        int sortOrder,
        @Valid @NotNull I18nText title,
        @Valid @NotNull I18nText tagline,
        @Valid @NotNull I18nText period,
        @NotNull @Size(min = 1, max = 3) List<@NotNull Category> categories,
        @NotNull List<@NotBlank String> tags,
        @NotNull ProjectKind kind,
        boolean featured,
        @Nullable @Pattern(regexp = "^(https://\\S+|/\\S*)$") String demoUrl,
        // Required: an editor that leaves it out must not quietly open a protected demo to everyone.
        @NotNull DemoAccess demoAccess,
        @Nullable @Pattern(regexp = Patterns.ID) String opsNodeId,
        @Valid @NotNull I18nText role,
        @Valid @NotNull I18nText context,
        @NotNull List<@Valid @NotNull AdminSection> sections,
        // Required: an editor that leaves them out must not quietly erase them.
        @NotNull List<@Valid @NotNull AdminScreenshot> screenshots,
        @Nullable @Pattern(regexp = Patterns.HTTPS_URL) String repoUrl,
        @NotNull List<@Valid @NotNull AdminTeamMember> team,
        boolean confidential,
        boolean published) {

    public record AdminSection(@Valid @NotNull I18nText heading, @NotEmpty List<@Valid @NotNull I18nText> paragraphs) {
    }

    /** A screen of the application: a file of the site, described in every language. */
    public record AdminScreenshot(@NotNull @Pattern(regexp = Patterns.SITE_PATH) String src,
                                  @Valid @NotNull I18nText alt) {
    }

    /** A teammate: name, and GitHub handle if any. */
    public record AdminTeamMember(@NotBlank String name, @Nullable String githubHandle) {
    }
}
