package fyi.petitlang.portfolio.ops.internal;

import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Limit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentRepository extends JpaRepository<IncidentEntity, Long> {

    Optional<IncidentEntity> findFirstByNodeKeyAndEndedAtIsNullOrderByStartedAtDesc(String nodeKey);

    List<IncidentEntity> findAllByOrderByStartedAtDesc(Limit limit);
}
