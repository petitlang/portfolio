package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.AdminEdge;
import fyi.petitlang.portfolio.ops.AdminNode;
import fyi.petitlang.portfolio.ops.NodeKind;
import fyi.petitlang.portfolio.ops.Position;

/** Between stored nodes and edges and what the admin edits. */
public final class OpsAdminMapper {

    private OpsAdminMapper() {
    }

    public static AdminNode toAdmin(OpsNodeEntity e) {
        return new AdminNode(e.key, e.sortOrder, e.label, e.sublabel, e.description, NodeKind.fromValue(e.kind),
                e.publicUrl, new Position(e.positionX, e.positionY), e.containerName, e.deployed);
    }

    public static OpsNodeEntity newNode(String key) {
        var e = new OpsNodeEntity();
        e.key = key;
        return e;
    }

    public static void apply(AdminNode n, OpsNodeEntity e) {
        e.sortOrder = n.sortOrder();
        e.label = n.label();
        e.sublabel = n.sublabel();
        e.description = n.description();
        e.kind = n.kind().value();
        e.publicUrl = n.publicUrl();
        e.positionX = n.position().x();
        e.positionY = n.position().y();
        e.containerName = n.containerName();
        e.deployed = n.deployed();
    }

    public static void move(OpsNodeEntity e, double x, double y) {
        e.positionX = (int) Math.round(x);
        e.positionY = (int) Math.round(y);
    }

    public static AdminEdge toAdmin(OpsEdgeEntity e) {
        return new AdminEdge(e.id, e.sortOrder, e.source, e.target, e.label);
    }

    public static OpsEdgeEntity newEdge(String id) {
        var e = new OpsEdgeEntity();
        e.id = id;
        return e;
    }

    public static void apply(AdminEdge x, OpsEdgeEntity e) {
        e.sortOrder = x.sortOrder();
        e.source = x.source();
        e.target = x.target();
        e.label = x.label();
    }

    public static String id(OpsEdgeEntity e) {
        return e.id;
    }
}
