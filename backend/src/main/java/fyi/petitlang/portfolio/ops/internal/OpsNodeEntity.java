package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.jspecify.annotations.Nullable;

@Entity
@Table(name = "ops_node")
public class OpsNodeEntity {

    @Id
    String key;
    int sortOrder;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText label;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText sublabel;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText description;
    String kind;
    @Nullable String publicUrl;
    @Column(name = "position_x")
    int positionX;
    @Column(name = "position_y")
    int positionY;
    /** The Docker container to watch; never shown to visitors. */
    @Nullable String containerName;
    boolean deployed;

    protected OpsNodeEntity() {
    }

    public String key() {
        return key;
    }
}
