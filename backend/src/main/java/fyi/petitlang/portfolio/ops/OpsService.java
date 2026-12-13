package fyi.petitlang.portfolio.ops;

import fyi.petitlang.portfolio.ops.internal.IncidentRepository;
import fyi.petitlang.portfolio.ops.internal.OpsEdgeRepository;
import fyi.petitlang.portfolio.ops.internal.OpsMapper;
import fyi.petitlang.portfolio.ops.internal.OpsNodeRepository;
import fyi.petitlang.portfolio.ops.internal.OpsQueries;
import fyi.petitlang.portfolio.ops.internal.SeriesReader;
import fyi.petitlang.portfolio.ops.internal.StatusMonitor;
import fyi.petitlang.portfolio.shared.Lang;
import java.time.Clock;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.data.domain.Limit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Reads the ops diagram and the status of each service. */
@Service
@Transactional(readOnly = true)
public class OpsService {

    private final OpsNodeRepository nodes;
    private final OpsEdgeRepository edges;
    private final StatusMonitor monitor;
    private final IncidentRepository incidents;
    private final OpsQueries queries;
    private final SeriesReader series;
    private final Clock clock;

    OpsService(OpsNodeRepository nodes, OpsEdgeRepository edges, StatusMonitor monitor, IncidentRepository incidents,
               OpsQueries queries, SeriesReader series, Clock clock) {
        this.nodes = nodes;
        this.edges = edges;
        this.monitor = monitor;
        this.incidents = incidents;
        this.queries = queries;
        this.series = series;
        this.clock = clock;
    }

    /** Every service's light in diagram order, as of the latest round. */
    public OpsStatus status() {
        var snapshot = monitor.snapshot();
        return new OpsStatus(snapshot.checkedAt(), nodes.findAllByOrderBySortOrderAsc().stream()
                .map(n -> new NodeStatusEntry(n.key(), snapshot.statuses().getOrDefault(n.key(), NodeStatus.UNKNOWN)))
                .toList());
    }

    /** The latest incidents, newest first. */
    public List<Incident> incidents(int limit) {
        return incidents.findAllByOrderByStartedAtDesc(Limit.of(limit)).stream().map(OpsMapper::toIncident).toList();
    }

    /** Share of good checks of each checked service over the last {@code days} days. */
    public List<Uptime> uptime(int days) {
        return queries.uptime(clock.instant().minus(Duration.ofDays(days)), days);
    }

    /** A metric of one service over 1h, 24h or 7d. */
    public Series series(String nodeKey, String metric, String range) {
        return series.read(nodeKey, metric, range);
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
