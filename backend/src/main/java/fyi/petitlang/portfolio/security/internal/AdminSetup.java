package fyi.petitlang.portfolio.security.internal;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import org.jspecify.annotations.Nullable;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** The one-time setup that lets the owner register the first passkey. */
@Component
public class AdminSetup {

    public enum Outcome { DISABLED, WRONG_TOKEN, CLOSED, ALLOWED }

    private final AdminSecurityProperties properties;
    private final JdbcTemplate jdbc;

    AdminSetup(AdminSecurityProperties properties, JdbcTemplate jdbc) {
        this.properties = properties;
        this.jdbc = jdbc;
    }

    /** Checks the token first, so someone without it cannot learn whether a passkey exists. */
    public Outcome check(@Nullable String token) {
        if (properties.setupToken().isBlank()) {
            return Outcome.DISABLED;
        }
        if (token == null || !MessageDigest.isEqual(
                token.getBytes(StandardCharsets.UTF_8), properties.setupToken().getBytes(StandardCharsets.UTF_8))) {
            return Outcome.WRONG_TOKEN;
        }
        Integer passkeys = jdbc.queryForObject("select count(*) from user_credentials", Integer.class);
        return passkeys != null && passkeys > 0 ? Outcome.CLOSED : Outcome.ALLOWED;
    }
}
