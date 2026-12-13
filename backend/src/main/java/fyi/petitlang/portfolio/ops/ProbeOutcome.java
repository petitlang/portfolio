package fyi.petitlang.portfolio.ops;

import java.time.Duration;
import org.jspecify.annotations.Nullable;

/**
 * One check of a service's public URL.
 *
 * @param failure a short reason such as "timeout" or "HTTP 502"; never raw exception text
 */
public record ProbeOutcome(boolean ok, Duration latency, @Nullable Integer httpStatus, @Nullable String failure) {
}
