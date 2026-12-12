package fyi.petitlang.portfolio.shared;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import jakarta.persistence.Entity;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

/** Translated text is stored as JSONB {"fr","en","zh"} and must come back unchanged. */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class I18nTextPersistenceTest {

    /** A test-only view of the skill_group table. */
    @Entity
    @Table(name = "skill_group")
    static class SkillGroupRow {
        @Id
        String id;
        int sortOrder;
        @JdbcTypeCode(SqlTypes.JSON)
        I18nText name;
        @JdbcTypeCode(SqlTypes.JSON)
        List<String> items;
    }

    @Autowired
    EntityManager entityManager;

    @Test
    void translatedTextSurvivesTheDatabase() {
        var row = new SkillGroupRow();
        row.id = "round-trip";
        row.sortOrder = 1;
        row.name = new I18nText("Embarqué", "Embedded", "嵌入式");
        row.items = List.of("C", "Zephyr / nRF Connect SDK");
        entityManager.persist(row);
        entityManager.flush();
        entityManager.clear();

        var reloaded = entityManager.find(SkillGroupRow.class, "round-trip");

        assertThat(reloaded.name).isEqualTo(new I18nText("Embarqué", "Embedded", "嵌入式"));
        assertThat(reloaded.items).containsExactly("C", "Zephyr / nRF Connect SDK");
    }
}
