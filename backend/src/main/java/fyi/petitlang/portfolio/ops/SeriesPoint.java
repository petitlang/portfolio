package fyi.petitlang.portfolio.ops;

import java.time.Instant;

/** One point of a metric over time. */
public record SeriesPoint(Instant t, double v) {
}
