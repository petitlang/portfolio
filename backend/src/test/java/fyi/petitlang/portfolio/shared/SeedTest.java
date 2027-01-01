package fyi.petitlang.portfolio.shared;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

/** After Flyway, the database holds exactly the content of frontend/content/*.json. */
@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import(TestcontainersConfiguration.class)
@ActiveProfiles("test")
class SeedTest {

    @Autowired
    JdbcTemplate jdbc;

    @ParameterizedTest
    @CsvSource({
        "profile, 1",
        "experience, 4",
        "education, 2",
        "skill_group, 7",
        "ops_node, 10",
        "ops_edge, 9",
        "project, 10",
        "project_entry, 10",
    })
    void everyFixtureRowIsSeeded(String table, int rows) {
        assertThat(jdbc.queryForObject("select count(*) from " + table, Integer.class)).isEqualTo(rows);
    }

    @Test
    void translatedTitlesAreQueryable() {
        assertThat(jdbc.queryForObject("select title->>'en' from project where slug = 'agendax'", String.class))
                .isEqualTo("AgendaX · restaurant scheduling");
    }
}
