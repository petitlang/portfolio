package fyi.petitlang.portfolio.profile.internal;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ExperienceRepository extends JpaRepository<ExperienceEntity, String> {
    List<ExperienceEntity> findAllByOrderByStartMonthDesc();
}
