package fyi.petitlang.portfolio.ops.internal;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OpsNodeRepository extends JpaRepository<OpsNodeEntity, String> {

    List<OpsNodeEntity> findAllByOrderBySortOrderAsc();
}
