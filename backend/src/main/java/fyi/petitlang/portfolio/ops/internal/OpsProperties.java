package fyi.petitlang.portfolio.ops.internal;

import java.net.URI;
import java.time.Duration;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.boot.context.properties.bind.DefaultValue;

/**
 * Monitoring settings ({@code portfolio.ops.*}).
 *
 * @param probeInterval      time between two monitoring rounds
 * @param probeTimeout       how long one check may take before it counts as failed
 * @param retention          how long check results are kept
 * @param prometheusUrl      where Prometheus answers, inside the monitoring network
 * @param accessClientId     Cloudflare Access service token id; empty sends no token
 * @param accessClientSecret its secret; empty sends no token
 * @param accessHosts        the hosts Access protects: only checks of these exact hosts carry the token
 */
@ConfigurationProperties("portfolio.ops")
public record OpsProperties(
        @DefaultValue("15s") Duration probeInterval,
        @DefaultValue("5s") Duration probeTimeout,
        @DefaultValue("30d") Duration retention,
        @DefaultValue("http://portfolio-prometheus:9090") URI prometheusUrl,
        @DefaultValue("") String accessClientId,
        @DefaultValue("") String accessClientSecret,
        @DefaultValue List<String> accessHosts) {

    public ServiceToken serviceToken() {
        return new ServiceToken(accessClientId, accessClientSecret, accessHosts);
    }

    /** Never prints the Access secret. */
    @Override
    public String toString() {
        return "OpsProperties[probeInterval=" + probeInterval + ", probeTimeout=" + probeTimeout
                + ", retention=" + retention + ", prometheusUrl=" + prometheusUrl
                + ", accessToken=" + serviceToken() + "]";
    }
}
