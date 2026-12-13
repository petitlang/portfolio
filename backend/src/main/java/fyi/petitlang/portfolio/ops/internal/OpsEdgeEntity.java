package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "ops_edge")
public class OpsEdgeEntity {

    @Id
    String id;
    int sortOrder;
    String source;
    String target;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText label;

    protected OpsEdgeEntity() {
    }
}
