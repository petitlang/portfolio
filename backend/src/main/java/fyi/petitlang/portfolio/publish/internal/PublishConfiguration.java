package fyi.petitlang.portfolio.publish.internal;

import fyi.petitlang.portfolio.shared.ContentChanged;
import java.net.http.HttpClient;
import java.time.Clock;
import java.time.Duration;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.modulith.events.ApplicationModuleListener;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(PublishProperties.class)
class PublishConfiguration {

    private static final Duration GITHUB_TIMEOUT = Duration.ofSeconds(10);

    @Bean
    SiteRebuilder gitHubSiteRebuilder(PublishProperties properties) {
        var requestFactory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(GITHUB_TIMEOUT).build());
        requestFactory.setReadTimeout(GITHUB_TIMEOUT);
        var github = RestClient.builder().baseUrl("https://api.github.com").requestFactory(requestFactory).build();
        return GitHubSiteRebuilder.of(github, properties.repository(), properties.githubToken());
    }

    @Bean
    RebuildCoalescer rebuildCoalescer(SiteRebuilder rebuilder, PublishProperties properties) {
        return new RebuildCoalescer(rebuilder, properties.quietPeriod(), properties.maxDelay());
    }

    /** Every content change, after its transaction commits, joins the current burst. */
    @Component
    static class ContentChangedListener {

        private final RebuildCoalescer coalescer;

        ContentChangedListener(RebuildCoalescer coalescer) {
            this.coalescer = coalescer;
        }

        @ApplicationModuleListener
        void on(ContentChanged change) {
            coalescer.changed(change.at());
        }
    }

    /** Checks every 5 s whether a rebuild is due; tests check themselves instead. */
    @Component
    @ConditionalOnProperty(prefix = "portfolio.publish.schedule", name = "enabled", havingValue = "true",
            matchIfMissing = true)
    static class PublishSchedule {

        private final RebuildCoalescer coalescer;
        private final Clock clock;

        PublishSchedule(RebuildCoalescer coalescer, Clock clock) {
            this.coalescer = coalescer;
            this.clock = clock;
        }

        @Scheduled(fixedDelay = 5_000)
        void flush() {
            coalescer.flushIfDue(clock.instant());
        }
    }
}
