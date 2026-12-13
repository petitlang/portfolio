package fyi.petitlang.portfolio.ops.internal;

import java.net.http.HttpClient;
import java.time.Duration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.web.client.RestClient;

/** The real outside world: HTTP checks and Prometheus. Tests replace both with fakes. */
@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(OpsProperties.class)
class OpsConfiguration {

    private static final Duration PROMETHEUS_TIMEOUT = Duration.ofSeconds(3);

    /** Metric series cost Prometheus queries: 30 a minute per visitor. */
    @Bean
    RateLimiter seriesRateLimiter() {
        return new RateLimiter(30, Duration.ofMinutes(1));
    }

    @Bean
    Prober httpProber(OpsProperties properties) {
        return new HttpProber(properties.probeTimeout(), properties.serviceToken());
    }

    @Bean
    MetricsClient prometheusMetricsClient(OpsProperties properties) {
        var requestFactory = new JdkClientHttpRequestFactory(
                HttpClient.newBuilder().connectTimeout(PROMETHEUS_TIMEOUT).build());
        requestFactory.setReadTimeout(PROMETHEUS_TIMEOUT);
        return new PrometheusMetricsClient(RestClient.builder()
                .baseUrl(properties.prometheusUrl().toString())
                .requestFactory(requestFactory)
                .build());
    }
}
