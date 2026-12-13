package fyi.petitlang.portfolio.ops.internal;

import java.util.List;

/**
 * A Cloudflare Access service token: lets the checks reach demos that Access protects.
 *
 * @param hosts the exact host names that get the token; no other host ever does
 */
public record ServiceToken(String clientId, String clientSecret, List<String> hosts) {
}
