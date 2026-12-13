package fyi.petitlang.portfolio.profile.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "education")
public class EducationEntity {

    @Id
    String id;
    String school;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText degree;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText detail;
    String startYear;
    String endYear;

    protected EducationEntity() {
    }
}
