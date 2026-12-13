package fyi.petitlang.portfolio.shared;

import java.time.Instant;

/**
 * Published when the admin saves content, so the static site can be rebuilt.
 *
 * @param area {@code profile}, {@code projects} or {@code ops}
 * @param at   when the change was saved
 */
public record ContentChanged(String area, Instant at) {
}
