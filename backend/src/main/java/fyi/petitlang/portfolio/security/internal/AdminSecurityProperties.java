package fyi.petitlang.portfolio.security.internal;

import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Admin sign-in settings ({@code portfolio.security.*}).
 *
 * @param rpId           the passkey relying party: the site's domain
 * @param allowedOrigins the pages allowed to call the API from a browser
 * @param setupToken     one-time token to register the first passkey; empty turns setup off
 */
@ConfigurationProperties("portfolio.security")
public record AdminSecurityProperties(
        @DefaultValue("petitlang.fyi") String rpId,
        @DefaultValue("https://petitlang.fyi") List<String> allowedOrigins,
        @DefaultValue("") String setupToken) {
}
