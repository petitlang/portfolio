package fyi.petitlang.portfolio.profile.internal;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SkillGroupRepository extends JpaRepository<SkillGroupEntity, String> {
    List<SkillGroupEntity> findAllByOrderBySortOrderAsc();
}
