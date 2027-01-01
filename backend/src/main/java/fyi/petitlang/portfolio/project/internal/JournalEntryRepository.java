package fyi.petitlang.portfolio.project.internal;

import fyi.petitlang.portfolio.project.JournalStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface JournalEntryRepository extends JpaRepository<JournalEntryEntity, Long> {

    /** Every entry, drafts included: for the admin only. */
    List<JournalEntryEntity> findAllByProjectSlugOrderBySortOrderAscIdAsc(String projectSlug);

    /** One entry, draft or not: for the admin only. */
    Optional<JournalEntryEntity> findByProjectSlugAndEntryId(String projectSlug, String entryId);

    List<JournalEntryEntity> findAllByProjectSlugAndStatusOrderBySortOrderAscIdAsc(String projectSlug, String status);

    Optional<JournalEntryEntity> findByProjectSlugAndEntryIdAndStatus(String projectSlug, String entryId, String status);

    /** What visitors may read of a project's journal, in its set order. */
    default List<JournalEntryEntity> published(String projectSlug) {
        return findAllByProjectSlugAndStatusOrderBySortOrderAscIdAsc(projectSlug, JournalStatus.PUBLISHED.value());
    }

    default Optional<JournalEntryEntity> published(String projectSlug, String entryId) {
        return findByProjectSlugAndEntryIdAndStatus(projectSlug, entryId, JournalStatus.PUBLISHED.value());
    }
}
