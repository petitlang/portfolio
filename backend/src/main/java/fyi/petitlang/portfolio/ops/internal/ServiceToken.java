package fyi.petitlang.portfolio.ops.internal;

import java.net.URI;
import java.util.List;

/**
 * A Cloudflare Access service token: lets the checks reach demos that Access protects.
 *
 * @param hosts the exact host names that get the token; no other host ever does
 */
public record ServiceToken(String clientId, String clientSecret, List<String> hosts) {

    public static final ServiceToken NONE = new ServiceToken("", "", List.of());

    public ServiceToken {
        hosts = List.copyOf(hosts);
    }

    /** Only with both halves of the token, and only to a host that is exactly one of {@link #hosts}. */
    public boolean appliesTo(URI url) {
        return !clientId.isBlank() && !clientSecret.isBlank() && url.getHost() != null && hosts.contains(url.getHost());
    }

    /** Never prints the secret. */
    @Override
    public String toString() {
        return "ServiceToken[clientId=" + clientId + ", clientSecret=" + (clientSecret.isEmpty() ? "" : "(hidden)")
                + ", hosts=" + hosts + "]";
    }
}
