package fyi.petitlang.portfolio.ops;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.ops.internal.OpsProperties;
import fyi.petitlang.portfolio.ops.internal.ServiceToken;
import java.io.IOException;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.boot.context.properties.bind.Binder;
import org.springframework.boot.env.YamlPropertySourceLoader;
import org.springframework.core.env.MapPropertySource;
import org.springframework.core.env.StandardEnvironment;
import org.springframework.core.io.ClassPathResource;

/** application.yaml reads the Cloudflare Access service token from the variables infra/.env sets. */
class OpsSettingsTest {

    static final Map<String, Object> TOKEN = Map.of(
            "OPS_ACCESS_CLIENT_ID", "client-id.access",
            "OPS_ACCESS_CLIENT_SECRET", "access-secret-0123456789abcdef",
            "OPS_ACCESS_HOSTS", "ctf2.petitlang.fyi,other.petitlang.fyi");

    /** portfolio.ops as the API binds it from application.yaml and these environment variables only. */
    static OpsProperties settings(Map<String, Object> variables) throws IOException {
        var environment = new StandardEnvironment();
        var sources = environment.getPropertySources();
        sources.remove(StandardEnvironment.SYSTEM_ENVIRONMENT_PROPERTY_SOURCE_NAME);
        sources.remove(StandardEnvironment.SYSTEM_PROPERTIES_PROPERTY_SOURCE_NAME);
        sources.addFirst(new MapPropertySource("variables", variables));
        new YamlPropertySourceLoader().load("application.yaml", new ClassPathResource("application.yaml"))
                .forEach(sources::addLast);
        return Binder.get(environment).bind("portfolio.ops", OpsProperties.class).get();
    }

    @Test
    void theServiceTokenComesFromTheEnvironment() throws IOException {
        var ops = settings(TOKEN);
        assertThat(ops.accessClientId()).isEqualTo("client-id.access");
        assertThat(ops.accessClientSecret()).isEqualTo("access-secret-0123456789abcdef");
        assertThat(ops.accessHosts()).containsExactly("ctf2.petitlang.fyi", "other.petitlang.fyi");
        assertThat(ops.serviceToken()).isEqualTo(new ServiceToken(
                "client-id.access", "access-secret-0123456789abcdef",
                List.of("ctf2.petitlang.fyi", "other.petitlang.fyi")));
    }

    @Test
    void withoutTheVariablesThereIsNoToken() throws IOException {
        var ops = settings(Map.of());
        assertThat(ops.accessClientId()).isEmpty();
        assertThat(ops.accessClientSecret()).isEmpty();
        assertThat(ops.accessHosts()).isEmpty();
    }

    @Test
    void theSettingsNeverPrintTheSecret() throws IOException {
        assertThat(settings(TOKEN).toString())
                .contains("client-id.access")
                .doesNotContain("access-secret-0123456789abcdef");
    }
}
