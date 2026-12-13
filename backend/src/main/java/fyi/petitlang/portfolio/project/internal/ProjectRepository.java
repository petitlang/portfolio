package fyi.petitlang.portfolio.project.internal;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<ProjectEntity, String> {

    List<ProjectEntity> findAllByPublishedTrueOrderBySortOrderAsc();

    Optional<ProjectEntity> findBySlugAndPublishedTrue(String slug);
}
