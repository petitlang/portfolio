package fyi.petitlang.portfolio.security;

import fyi.petitlang.portfolio.security.internal.AdminSetup;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.jspecify.annotations.Nullable;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** The admin session: its CSRF token, who is signed in, and the one-time first-passkey setup. */
@RestController
@RequestMapping("/api/v1/admin")
class AdminSessionController {

    record CsrfTokenResponse(String headerName, String token) {
    }

    record Me(String username) {
    }

    private final AdminSetup setup;
    private final UserDetailsService users;
    private final SecurityContextRepository contexts;

    AdminSessionController(AdminSetup setup, UserDetailsService users, SecurityContextRepository contexts) {
        this.setup = setup;
        this.users = users;
        this.contexts = contexts;
    }

    /** The CSRF token the admin page must send with every change (it cannot read the API's cookies). */
    @GetMapping("/csrf")
    CsrfTokenResponse csrf(@Parameter(hidden = true) CsrfToken token) {
        return new CsrfTokenResponse(token.getHeaderName(), token.getToken());
    }

    @GetMapping("/me")
    Me me(Authentication authentication) {
        return new Me(authentication.getName());
    }

    /**
     * With the right one-time token and no passkey registered yet, signs this
     * session in as the admin so the browser can register the first passkey.
     */
    @PostMapping("/setup")
    ResponseEntity<Void> setup(@RequestHeader(value = "X-Setup-Token", required = false) @Nullable String token,
                               HttpServletRequest request, HttpServletResponse response) {
        switch (setup.check(token)) {
            case DISABLED -> throw problem(HttpStatus.NOT_FOUND, "setup is not enabled");
            case WRONG_TOKEN -> throw problem(HttpStatus.FORBIDDEN, "wrong setup token");
            case CLOSED -> throw problem(HttpStatus.CONFLICT, "setup is closed: a passkey is already registered");
            case ALLOWED -> {
                var admin = users.loadUserByUsername(SecurityConfig.ADMIN);
                var context = SecurityContextHolder.createEmptyContext();
                context.setAuthentication(UsernamePasswordAuthenticationToken.authenticated(
                        admin, null, admin.getAuthorities()));
                SecurityContextHolder.setContext(context);
                request.changeSessionId();
                contexts.saveContext(context, request, response);
            }
        }
        return ResponseEntity.noContent().build();
    }

    private static ErrorResponseException problem(HttpStatus status, String detail) {
        return new ErrorResponseException(status, ProblemDetail.forStatusAndDetail(status, detail), null);
    }
}
