package fyi.petitlang.portfolio.assets.internal;

import fyi.petitlang.portfolio.assets.ObjectStorage;
import java.net.URI;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(AssetsProperties.class)
class AssetsConfiguration {

    /** R2 when configured; otherwise uploads answer 503 instead of failing at startup. */
    @Bean
    ObjectStorage objectStorage(AssetsProperties properties) {
        if (!properties.configured()) {
            return (key, contentType, bytes) -> {
                throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "asset storage is not configured");
            };
        }
        var endpoint = URI.create("https://" + properties.accountId() + ".r2.cloudflarestorage.com");
        return new S3ObjectStorage(
                S3ObjectStorage.client(endpoint, properties.accessKeyId(), properties.secretAccessKey()),
                properties.bucket());
    }
}
