package fyi.petitlang.portfolio.profile.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.jspecify.annotations.Nullable;

/** The single row of the {@code profile} table (id = 1). */
@Entity
@Table(name = "profile")
public class ProfileEntity {

    /** A spoken language as stored: both fields translated. */
    public record LanguageEntry(I18nText name, I18nText level) {
    }

    @Id
    Integer id;
    String fullName;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText headline;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText about;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText location;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText openTo;
    String email;
    String phone;
    String linkedinUrl;
    String githubUrl;
    @Nullable String photoSrc;
    @JdbcTypeCode(SqlTypes.JSON)
    @Nullable I18nText photoAlt;
    @JdbcTypeCode(SqlTypes.JSON)
    List<LanguageEntry> languages;

    protected ProfileEntity() {
    }
}
