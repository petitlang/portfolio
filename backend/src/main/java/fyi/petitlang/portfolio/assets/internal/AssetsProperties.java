package fyi.petitlang.portfolio.assets.internal;

import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Cloudflare R2 settings ({@code portfolio.assets.*}); empty account id means uploads are off.
 *
 * @param publicBaseUrl where the bucket's files are served, e.g. a custom domain on R2
 */
@ConfigurationProperties("portfolio.assets")
public record AssetsProperties(
        @DefaultValue("") String accountId,
        @DefaultValue("") String accessKeyId,
        @DefaultValue("") String secretAccessKey,
        @DefaultValue("") String bucket,
        @DefaultValue("https://assets.petitlang.fyi") String publicBaseUrl) {

    public boolean configured() {
        return !accountId.isBlank() && !accessKeyId.isBlank() && !secretAccessKey.isBlank() && !bucket.isBlank();
    }
}
