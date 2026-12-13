package fyi.petitlang.portfolio.security.internal;

import com.fasterxml.jackson.annotation.JsonInclude;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.json.ProblemDetailJacksonMixin;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.web.AuthenticationEntryPoint;
import org.springframework.security.web.access.AccessDeniedHandler;
import org.springframework.security.web.csrf.CsrfException;
import tools.jackson.databind.json.JsonMapper;

/** Security refusals written as RFC 9457 problems, like every other error of the API. */
public final class ProblemResponses {

    /** Written like Spring MVC writes problems: no null fields. */
    private static final JsonMapper JSON = JsonMapper.builder()
            .addMixIn(ProblemDetail.class, ProblemDetailJacksonMixin.class)
            .changeDefaultPropertyInclusion(inclusion -> inclusion.withValueInclusion(JsonInclude.Include.NON_NULL))
            .build();

    private ProblemResponses() {
    }

    static void write(HttpServletResponse response, HttpStatus status, String detail) throws IOException {
        response.setStatus(status.value());
        response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        JSON.writeValue(response.getOutputStream(), ProblemDetail.forStatusAndDetail(status, detail));
    }

    /** 401 for the admin API: sign in with the passkey first. */
    public static AuthenticationEntryPoint signInFirst() {
        return (request, response, e) ->
                write(response, HttpStatus.UNAUTHORIZED, "sign in with your passkey first");
    }

    /** 403 for the admin API, saying when the CSRF token is the reason. */
    public static AccessDeniedHandler denied() {
        return (request, response, e) -> write(response, HttpStatus.FORBIDDEN, reason(e));
    }

    /** 404 for anything outside the API: unknown paths reveal nothing. */
    public static AuthenticationEntryPoint notFound() {
        return (request, response, e) -> write(response, HttpStatus.NOT_FOUND, "nothing here");
    }

    public static AccessDeniedHandler notFoundWhenDenied() {
        return (request, response, e) -> write(response, HttpStatus.NOT_FOUND, "nothing here");
    }

    private static String reason(AccessDeniedException e) {
        return e instanceof CsrfException ? "missing or invalid CSRF token" : "not allowed";
    }
}
