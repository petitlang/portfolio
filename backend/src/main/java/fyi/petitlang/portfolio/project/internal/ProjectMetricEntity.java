package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.shared.I18nText;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

@Entity
@Table(name = "project_metric")
public class ProjectMetricEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String projectSlug;
    int sortOrder;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText label;
    @JdbcTypeCode(SqlTypes.JSON)
    I18nText value;

    protected ProjectMetricEntity() {
    }
}
