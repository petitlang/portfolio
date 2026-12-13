package fyi.petitlang.portfolio.ops;

/** One service's light: {@code id} is the node id of the topology. */
public record NodeStatusEntry(String id, NodeStatus status) {
}
