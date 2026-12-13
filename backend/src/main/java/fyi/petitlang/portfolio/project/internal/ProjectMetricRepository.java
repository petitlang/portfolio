package fyi.petitlang.portfolio.project.internal;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectMetricRepository extends JpaRepository<ProjectMetricEntity, Long> {

    List<ProjectMetricEntity> findAllByProjectSlugOrderBySortOrderAsc(String projectSlug);
}
