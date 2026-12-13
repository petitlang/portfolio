package fyi.petitlang.portfolio.profile.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.jspecify.annotations.Nullable;

@Entity
@Table(name = "experience")
public class ExperienceEntity {

    @Id
    String id;
    String organization;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText organizationNote;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText role;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText location;
    String startMonth;
    @Nullable String endMonth;
    @JdbcTypeCode(SqlTypes.JSON)
    List<I18nText> bullets;

    protected ExperienceEntity() {
    }
}
