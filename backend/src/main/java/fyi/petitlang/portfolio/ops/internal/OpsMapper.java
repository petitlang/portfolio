package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.Incident;
import fyi.petitlang.portfolio.ops.NodeKind;
import fyi.petitlang.portfolio.ops.NodeStatus;
import fyi.petitlang.portfolio.ops.Position;
import fyi.petitlang.portfolio.ops.ServiceEdge;
import fyi.petitlang.portfolio.ops.ServiceNode;
import fyi.petitlang.portfolio.shared.Lang;

/** Turns stored nodes and edges (every language) into the public shapes (one language). */
public final class OpsMapper {

    private OpsMapper() {
    }

    public static ServiceNode toNode(OpsNodeEntity e, NodeStatus status, Lang lang) {
        return new ServiceNode(
                e.key,
                e.label.in(lang),
                e.sublabel.in(lang),
                e.description.in(lang),
                NodeKind.fromValue(e.kind),
                e.publicUrl,
                new Position(e.positionX, e.positionY),
                status);
    }

    public static ServiceEdge toEdge(OpsEdgeEntity e, Lang lang) {
        return new ServiceEdge(e.id, e.source, e.target, e.label.in(lang));
    }

    public static Incident toIncident(IncidentEntity e) {
        return new Incident(e.nodeKey, e.startedAt, e.endedAt, e.cause);
    }
}
