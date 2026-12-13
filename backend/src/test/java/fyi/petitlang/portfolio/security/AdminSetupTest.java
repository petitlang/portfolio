package fyi.petitlang.portfolio.security;

import static org.assertj.core.api.Assertions.assertThat;

import fyi.petitlang.portfolio.security.internal.AdminSetup;
import org.junit.jupiter.api.Test;

/** The one-time setup token must be long and not the example value, or setup stays off. */
class AdminSetupTest {

    @Test
    void weakTokensKeepSetupOff() {
        assertThat(AdminSetup.strongEnough("change-me")).isFalse();
        assertThat(AdminSetup.strongEnough("x".repeat(31))).isFalse();
        assertThat(AdminSetup.strongEnough("")).isFalse();
    }

    @Test
    void aLongRandomTokenIsAccepted() {
        assertThat(AdminSetup.strongEnough("3f1c9a7e5b2d8c4f6a1e0b9d7c5a3f2e")).isTrue();
    }
}
