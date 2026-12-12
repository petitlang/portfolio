package fyi.petitlang.portfolio.ops;

import java.util.List;

/** The ops diagram: services and how they connect. */
public record OpsTopology(List<ServiceNode> nodes, List<ServiceEdge> edges) {
}
