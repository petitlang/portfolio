package fyi.petitlang.portfolio.ops.internal;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IncidentRepository extends JpaRepository<IncidentEntity, Long> {

    Optional<IncidentEntity> findFirstByNodeKeyAndEndedAtIsNullOrderByStartedAtDesc(String nodeKey);
}
