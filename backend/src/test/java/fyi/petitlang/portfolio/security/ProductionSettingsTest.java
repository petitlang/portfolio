package fyi.petitlang.portfolio.security;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.config.YamlPropertiesFactoryBean;
import org.springframework.core.io.ClassPathResource;

/** Production settings that protect the admin session. */
class ProductionSettingsTest {

    @Test
    void theSessionCookieCannotBeSetByAnotherSubdomain() {
        var yaml = new YamlPropertiesFactoryBean();
        yaml.setResources(new ClassPathResource("application-prod.yaml"));
        var properties = yaml.getObject();
        // A __Host- cookie is Secure, has Path=/ and no Domain: demos on other subdomains cannot plant it.
        assertThat(properties.getProperty("server.servlet.session.cookie.name")).isEqualTo("__Host-SESSION");
        assertThat(properties.getProperty("server.servlet.session.cookie.secure")).isEqualTo("true");
    }
}
