package fyi.petitlang.portfolio;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.modulith.Modulithic;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.scheduling.annotation.EnableScheduling;

/**
 * The petitlang.fyi API: site content, live status of the home-server
 * services, and the admin API. Each top-level package is a Spring Modulith
 * module; {@code shared} is the small kernel every module may use.
 */
@SpringBootApplication
@Modulithic(sharedModules = "shared")
@EnableScheduling
@EnableAsync
public class PortfolioApplication {

    public static void main(String[] args) {
        SpringApplication.run(PortfolioApplication.class, args);
    }
}
