package fyi.petitlang.portfolio.ops;

import fyi.petitlang.portfolio.ops.internal.RateLimiter;
import fyi.petitlang.portfolio.shared.Lang;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.ErrorResponseException;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/ops")
class OpsController {

    private final OpsService ops;
    private final RateLimiter seriesLimiter;
    private final Clock clock;

    OpsController(OpsService ops, RateLimiter seriesLimiter, Clock clock) {
        this.ops = ops;
        this.seriesLimiter = seriesLimiter;
        this.clock = clock;
    }

    /** The services, how they connect, and each one's status, in one language. */
    @GetMapping("/topology")
    OpsTopology topology(@RequestParam(defaultValue = "fr") Lang lang) {
        return ops.topology(lang);
    }

    /** Every service's status after the latest round; the same answer for every visitor for 10 s. */
    @GetMapping("/status")
    ResponseEntity<OpsStatus> status() {
        return ResponseEntity.ok().header(HttpHeaders.CACHE_CONTROL, "public, max-age=10").body(ops.status());
    }

    /** The latest incidents, newest first. */
    @GetMapping("/incidents")
    List<Incident> incidents(@RequestParam(defaultValue = "10") @Min(1) @Max(50) int limit) {
        return ops.incidents(limit);
    }

    /** Share of good checks per checked service over the last days. */
    @GetMapping("/uptime")
    List<Uptime> uptime(@RequestParam(defaultValue = "30") @Min(1) @Max(30) int days) {
        return ops.uptime(days);
    }

    /** One metric of one service; 30 requests a minute per visitor. */
    @GetMapping("/nodes/{key}/series")
    Series series(@PathVariable String key, @RequestParam String metric,
                  @RequestParam(defaultValue = "24h") String range, HttpServletRequest request) {
        String client = clientIp(request);
        Instant now = clock.instant();
        if (!seriesLimiter.tryAcquire(client, now)) {
            throw tooManyRequests(seriesLimiter.retryAfter(client, now));
        }
        return ops.series(key, metric, range);
    }

    /** Behind Cloudflare the visitor's address is in CF-Connecting-IP; the API is not reachable otherwise. */
    private static String clientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("CF-Connecting-IP");
        return forwarded != null && !forwarded.isBlank() ? forwarded.trim() : request.getRemoteAddr();
    }

    private static ErrorResponseException tooManyRequests(Duration retryAfter) {
        var problem = ProblemDetail.forStatusAndDetail(HttpStatus.TOO_MANY_REQUESTS,
                "too many metric requests, try again shortly");
        var error = new ErrorResponseException(HttpStatus.TOO_MANY_REQUESTS, problem, null);
        error.getHeaders().set(HttpHeaders.RETRY_AFTER, String.valueOf(Math.max(1, retryAfter.toSeconds())));
        return error;
    }
}
