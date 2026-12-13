package fyi.petitlang.portfolio.ops;

import fyi.petitlang.portfolio.ops.internal.OpsEdgeRepository;
import fyi.petitlang.portfolio.ops.internal.OpsMapper;
import fyi.petitlang.portfolio.ops.internal.OpsNodeRepository;
import fyi.petitlang.portfolio.ops.internal.StatusMonitor;
import fyi.petitlang.portfolio.shared.Lang;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reads the ops diagram and the status of each service. */
@Service
@Transactional(readOnly = true)
public class OpsService {

    private final OpsNodeRepository nodes;
    private final OpsEdgeRepository edges;
    private final StatusMonitor monitor;

    OpsService(OpsNodeRepository nodes, OpsEdgeRepository edges, StatusMonitor monitor) {
        this.nodes = nodes;
        this.edges = edges;
        this.monitor = monitor;
    }

    /** The diagram in one language, each node carrying its current status. */
    public OpsTopology topology(Lang lang) {
        Map<String, NodeStatus> statuses = currentStatuses();
        return new OpsTopology(
                nodes.findAllByOrderBySortOrderAsc().stream()
                        .map(n -> OpsMapper.toNode(n, statuses.getOrDefault(n.key(), NodeStatus.UNKNOWN), lang))
                        .toList(),
                edges.findAllByOrderBySortOrderAsc().stream().map(e -> OpsMapper.toEdge(e, lang)).toList());
    }

    /** The status of every node after the latest monitoring round; unknown before the first one. */
    public Map<String, NodeStatus> currentStatuses() {
        Map<String, NodeStatus> latest = monitor.snapshot().statuses();
        return nodes.findAllByOrderBySortOrderAsc().stream()
                .collect(Collectors.toMap(n -> n.key(), n -> latest.getOrDefault(n.key(), NodeStatus.UNKNOWN)));
    }
}
