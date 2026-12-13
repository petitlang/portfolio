package fyi.petitlang.portfolio.ops.internal;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface OpsEdgeRepository extends JpaRepository<OpsEdgeEntity, String> {

    List<OpsEdgeEntity> findAllByOrderBySortOrderAsc();

    List<OpsEdgeEntity> findAllBySourceOrTargetOrderBySortOrderAsc(String source, String target);
}
