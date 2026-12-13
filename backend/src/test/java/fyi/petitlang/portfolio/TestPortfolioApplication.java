package fyi.petitlang.portfolio;

import org.springframework.boot.SpringApplication;

/** Local dev loop: {@code ./mvnw spring-boot:test-run} runs the API against a PostgreSQL container. */
public class TestPortfolioApplication {

    public static void main(String[] args) {
        SpringApplication.from(PortfolioApplication::main)
                .with(TestcontainersConfiguration.class)
                .withAdditionalProfiles("dev")
                .run(args);
    }
}
