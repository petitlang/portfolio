package fyi.petitlang.portfolio.profile.internal;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EducationRepository extends JpaRepository<EducationEntity, String> {
    List<EducationEntity> findAllByOrderByStartYearDesc();
}
