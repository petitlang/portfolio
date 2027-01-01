package fyi.petitlang.portfolio.project.internal;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JournalEntryRepository extends JpaRepository<JournalEntryEntity, Long> {

    List<JournalEntryEntity> findAllByProjectSlugAndStatusOrderBySortOrderAscIdAsc(String projectSlug, String status);

    Optional<JournalEntryEntity> findByProjectSlugAndEntryIdAndStatus(String projectSlug, String entryId, String status);

    /** What visitors may read of a project's journal, in its set order. */
    default List<JournalEntryEntity> published(String projectSlug) {
        return findAllByProjectSlugAndStatusOrderBySortOrderAscIdAsc(projectSlug, JournalEntryEntity.PUBLISHED);
    }

    default Optional<JournalEntryEntity> published(String projectSlug, String entryId) {
        return findByProjectSlugAndEntryIdAndStatus(projectSlug, entryId, JournalEntryEntity.PUBLISHED);
    }
}
