package fyi.petitlang.portfolio;

import org.junit.jupiter.api.Test;
import org.springframework.modulith.core.ApplicationModules;
import org.springframework.modulith.docs.Documenter;

/** Modules may only use each other's top-level API, never their {@code internal} packages. */
class ModularityTests {

    private final ApplicationModules modules = ApplicationModules.of(PortfolioApplication.class);

    @Test
    void verifiesModuleStructure() {
        modules.verify();
    }

    @Test
    void writesDocumentation() {
        new Documenter(modules).writeDocumentation();
    }
}
