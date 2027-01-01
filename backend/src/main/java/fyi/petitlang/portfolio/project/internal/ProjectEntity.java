package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.jspecify.annotations.Nullable;

@Entity
@Table(name = "project")
public class ProjectEntity {

    /** A section as stored: heading and paragraphs in every language. */
    public record SectionEntry(I18nText heading, List<I18nText> paragraphs) {
    }

    /** A screenshot as stored: an in-site path, described in every language. */
    public record ScreenshotEntry(String src, I18nText alt) {
    }

    /** A teammate as stored. */
    public record TeamEntry(String name, @Nullable String githubHandle) {
    }

    @Id
    String slug;
    int sortOrder;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText title;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText tagline;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText period;
    /** Lower-case category names, as in the frontend fixtures. */
    @JdbcTypeCode(SqlTypes.JSON)
    List<String> categories;
    @JdbcTypeCode(SqlTypes.JSON)
    List<String> tags;
    String kind;
    boolean featured;
    @Nullable String demoUrl;
    /** "public" or "on-request", as in the frontend fixtures. */
    String demoAccess;
    /** The ops node whose status this project shows. */
    @Nullable String opsNodeKey;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText role;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText context;
    @JdbcTypeCode(SqlTypes.JSON)
    List<SectionEntry> sections;
    @JdbcTypeCode(SqlTypes.JSON)
    List<ScreenshotEntry> screenshots;
    @Nullable String repoUrl;
    @JdbcTypeCode(SqlTypes.JSON)
    List<TeamEntry> team;
    boolean confidential;
    boolean published;

    protected ProjectEntity() {
    }
}
