package fyi.petitlang.portfolio.security;

import fyi.petitlang.portfolio.security.internal.AdminSecurityProperties;
import fyi.petitlang.portfolio.security.internal.ProblemResponses;
import java.security.SecureRandom;
import java.util.Base64;
import java.util.List;
import java.util.Set;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.security.autoconfigure.actuate.web.servlet.EndpointRequest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.annotation.Order;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcOperations;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.logout.HttpStatusReturningLogoutSuccessHandler;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.webauthn.management.JdbcPublicKeyCredentialUserEntityRepository;
import org.springframework.security.web.webauthn.management.JdbcUserCredentialRepository;
import org.springframework.security.web.webauthn.management.PublicKeyCredentialUserEntityRepository;
import org.springframework.security.web.webauthn.management.UserCredentialRepository;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * Four filter chains, most specific first: the internal actuator port, the
 * admin API (session, passkeys, CSRF), the read-only public API (no session),
 * and a closed door for everything else.
 */
@Configuration(proxyBeanMethods = false)
@EnableConfigurationProperties(AdminSecurityProperties.class)
class SecurityConfig {

    static final String ADMIN = "admin";
    static final String CSRF_HEADER = "X-CSRF-TOKEN";

    /** Actuator answers only on the unpublished management port; Prometheus scrapes it there. */
    @Bean
    @Order(0)
    SecurityFilterChain actuatorChain(HttpSecurity http) throws Exception {
        return http.securityMatcher(EndpointRequest.toAnyEndpoint())
                .authorizeHttpRequests(a -> a.anyRequest().permitAll())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(c -> c.disable())
                .build();
    }

    @Bean
    @Order(1)
    SecurityFilterChain adminChain(HttpSecurity http, AdminSecurityProperties properties) throws Exception {
        var csrfTokens = new HttpSessionCsrfTokenRepository();
        csrfTokens.setHeaderName(CSRF_HEADER);
        return http.securityMatcher("/api/v1/admin/**", "/webauthn/**", "/login/webauthn", "/logout")
                .authorizeHttpRequests(a -> a
                        .requestMatchers(HttpMethod.GET, "/api/v1/admin/csrf").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/v1/admin/setup", "/webauthn/authenticate/options",
                                "/login/webauthn").permitAll()
                        .anyRequest().hasRole("ADMIN"))
                .csrf(c -> c.csrfTokenRepository(csrfTokens))
                .cors(c -> c.configurationSource(cors(properties.allowedOrigins(),
                        List.of("GET", "POST", "PUT", "DELETE"), true)))
                .webAuthn(w -> w
                        .rpName("petitlang.fyi")
                        .rpId(properties.rpId())
                        .allowedOrigins(Set.copyOf(properties.allowedOrigins()))
                        .disableDefaultRegistrationPage(true))
                .formLogin(f -> f.disable())
                .httpBasic(b -> b.disable())
                .requestCache(r -> r.disable())
                .logout(l -> l.logoutUrl("/logout")
                        .logoutSuccessHandler(new HttpStatusReturningLogoutSuccessHandler(HttpStatus.NO_CONTENT)))
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(ProblemResponses.signInFirst())
                        .accessDeniedHandler(ProblemResponses.denied()))
                .build();
    }

    @Bean
    @Order(2)
    SecurityFilterChain publicChain(HttpSecurity http, AdminSecurityProperties properties) throws Exception {
        return http.securityMatcher("/api/v1/**", "/livez", "/readyz", "/v3/api-docs/**")
                .authorizeHttpRequests(a -> a.anyRequest().permitAll())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(c -> c.disable())
                .cors(c -> c.configurationSource(cors(properties.allowedOrigins(), List.of("GET"), false)))
                .requestCache(r -> r.disable())
                .build();
    }

    @Bean
    @Order(3)
    SecurityFilterChain everythingElse(HttpSecurity http) throws Exception {
        return http.authorizeHttpRequests(a -> a.anyRequest().denyAll())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .csrf(c -> c.disable())
                .requestCache(r -> r.disable())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(ProblemResponses.notFound())
                        .accessDeniedHandler(ProblemResponses.notFoundWhenDenied()))
                .build();
    }

    /** The single admin. There is no password sign-in, so the password is random and never used. */
    @Bean
    UserDetailsService admin() {
        byte[] random = new byte[48];
        new SecureRandom().nextBytes(random);
        return new InMemoryUserDetailsManager(User.withUsername(ADMIN)
                .password("{noop}" + Base64.getEncoder().encodeToString(random))
                .roles("ADMIN")
                .build());
    }

    @Bean
    PublicKeyCredentialUserEntityRepository passkeyUsers(JdbcOperations jdbc) {
        return new JdbcPublicKeyCredentialUserEntityRepository(jdbc);
    }

    @Bean
    UserCredentialRepository passkeys(JdbcOperations jdbc) {
        return new JdbcUserCredentialRepository(jdbc);
    }

    @Bean
    SecurityContextRepository securityContextRepository() {
        return new HttpSessionSecurityContextRepository();
    }

    private static CorsConfigurationSource cors(List<String> origins, List<String> methods, boolean credentials) {
        var config = new CorsConfiguration();
        config.setAllowedOrigins(origins);
        config.setAllowedMethods(methods);
        config.setAllowedHeaders(List.of("Content-Type", CSRF_HEADER));
        config.setAllowCredentials(credentials);
        config.setMaxAge(3600L);
        var source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}
