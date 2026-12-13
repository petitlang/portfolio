package fyi.petitlang.portfolio.ops.internal;

import java.time.Instant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

public interface ProbeResultRepository extends JpaRepository<ProbeResultEntity, Long> {

    @Modifying
    @Transactional
    @Query("delete from ProbeResultEntity p where p.checkedAt < :cutoff")
    int deleteOlderThan(@Param("cutoff") Instant cutoff);
}
