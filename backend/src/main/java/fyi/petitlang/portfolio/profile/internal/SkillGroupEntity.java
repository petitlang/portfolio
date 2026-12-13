package fyi.petitlang.portfolio.profile.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "skill_group")
public class SkillGroupEntity {

    @Id
    String id;
    int sortOrder;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText name;
    @JdbcTypeCode(SqlTypes.JSON)
    List<String> items;

    protected SkillGroupEntity() {
    }
}
