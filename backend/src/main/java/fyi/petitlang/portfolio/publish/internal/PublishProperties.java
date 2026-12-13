package fyi.petitlang.portfolio.publish.internal;

import java.time.Duration;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Rebuild settings ({@code portfolio.publish.*}).
 *
 * @param githubToken fine-grained token allowed to send repository_dispatch; empty turns publishing off
 * @param repository  the repository whose workflow rebuilds the site
 */
@ConfigurationProperties("portfolio.publish")
public record PublishProperties(
        @DefaultValue("") String githubToken,
        @DefaultValue("petitlang/portfolio") String repository,
        @DefaultValue("60s") Duration quietPeriod,
        @DefaultValue("5m") Duration maxDelay) {
}
