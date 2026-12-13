package fyi.petitlang.portfolio.bdd;

import fyi.petitlang.portfolio.TestcontainersConfiguration;
import fyi.petitlang.portfolio.support.TestDoubles;
import io.cucumber.spring.CucumberContextConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.test.context.ActiveProfiles;

/** One application context, on a random port, shared by every scenario. */
@CucumberContextConfiguration
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@ActiveProfiles("test")
@Import({TestcontainersConfiguration.class, TestDoubles.class})
public class CucumberSpringConfiguration {
}
