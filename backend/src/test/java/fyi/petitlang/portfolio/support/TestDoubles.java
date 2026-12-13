package fyi.petitlang.portfolio.support;

import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/** Stand-ins for the outside world (HTTP checks, Prometheus, time), preferred over the real ones. */
@TestConfiguration(proxyBeanMethods = false)
public class TestDoubles {

    @Bean
    @Primary
    FakeProber fakeProber() {
        return new FakeProber();
    }

    @Bean
    @Primary
    FakeMetricsClient fakeMetricsClient() {
        return new FakeMetricsClient();
    }

    @Bean
    @Primary
    FakeObjectStorage fakeObjectStorage() {
        return new FakeObjectStorage();
    }

    @Bean
    @Primary
    FakeSiteRebuilder fakeSiteRebuilder() {
        return new FakeSiteRebuilder();
    }

    @Bean
    @Primary
    MutableClock mutableClock() {
        return new MutableClock();
    }
}
