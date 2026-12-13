package fyi.petitlang.portfolio.ops;

/** Share of good checks of a service over the last {@code days} days, in percent. */
public record Uptime(String nodeId, double percent, int days) {
}
