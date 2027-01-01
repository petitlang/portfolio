package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.jspecify.annotations.Nullable;

/** One step of a project's journal. What is not known is null, as in frontend/content/journal.json. */
@Entity
@Table(name = "project_entry")
public class JournalEntryEntity {

    static final String PUBLISHED = "published";

    /** Either a value, or before and after. */
    public record HighlightEntry(I18nText label, @Nullable I18nText value,
                                 @Nullable FigureEntry before, @Nullable FigureEntry after) {
    }

    public record FigureEntry(BigDecimal amount, I18nText text) {
    }

    public record ImageEntry(String src, int width, int height, I18nText alt, I18nText caption) {
    }

    public record LinkEntry(I18nText label, String url) {
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String projectSlug;
    /** Unique within the project; the last part of the entry's address. */
    String entryId;
    int sortOrder;
    /** YYYY-MM-DD or YYYY-MM. */
    @Nullable String entryDate;
    String kind;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText title;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText gist;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText situation;
    @JdbcTypeCode(SqlTypes.JSON)
    @Nullable I18nText reasoning;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText action;
    @JdbcTypeCode(SqlTypes.JSON)
    @Nullable I18nText result;
    @JdbcTypeCode(SqlTypes.JSON)
    @Nullable I18nText lesson;
    @JdbcTypeCode(SqlTypes.JSON)
    @Nullable HighlightEntry highlight;
    @JdbcTypeCode(SqlTypes.JSON)
    List<ImageEntry> images;
    @JdbcTypeCode(SqlTypes.JSON)
    List<LinkEntry> links;
    @JdbcTypeCode(SqlTypes.JSON)
    List<String> tags;
    /** "draft" or "published"; the public API reads only published entries. */
    String status;

    protected JournalEntryEntity() {
    }
}
