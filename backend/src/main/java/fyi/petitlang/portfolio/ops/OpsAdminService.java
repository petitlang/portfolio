package fyi.petitlang.portfolio.ops;

import static fyi.petitlang.portfolio.shared.AdminChecks.ensureNew;
import static fyi.petitlang.portfolio.shared.AdminChecks.existing;
import static fyi.petitlang.portfolio.shared.AdminChecks.sameId;

import fyi.petitlang.portfolio.ops.internal.OpsAdminMapper;
import fyi.petitlang.portfolio.ops.internal.OpsEdgeRepository;
import fyi.petitlang.portfolio.ops.internal.OpsNodeRepository;
import fyi.petitlang.portfolio.shared.ContentChanged;
import java.time.Clock;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/** The admin's edits to the ops diagram; the monitor sees node changes at its next round. */
@Service
@Transactional
public class OpsAdminService {

    private final OpsNodeRepository nodes;
    private final OpsEdgeRepository edges;
    private final ApplicationEventPublisher events;
    private final Clock clock;

    OpsAdminService(OpsNodeRepository nodes, OpsEdgeRepository edges, ApplicationEventPublisher events, Clock clock) {
        this.nodes = nodes;
        this.edges = edges;
        this.events = events;
        this.clock = clock;
    }

    @Transactional(readOnly = true)
    public List<AdminNode> nodes() {
        return nodes.findAllByOrderBySortOrderAsc().stream().map(OpsAdminMapper::toAdmin).toList();
    }

    @Transactional(readOnly = true)
    public AdminNode node(String key) {
        return OpsAdminMapper.toAdmin(existing(nodes, key, "ops node"));
    }

    public AdminNode createNode(AdminNode created) {
        ensureNew(nodes, created.id(), "ops node");
        var entity = OpsAdminMapper.newNode(created.id());
        OpsAdminMapper.apply(created, entity);
        nodes.save(entity);
        changed();
        return OpsAdminMapper.toAdmin(entity);
    }

    public AdminNode updateNode(String key, AdminNode update) {
        sameId(key, update.id());
        var entity = existing(nodes, key, "ops node");
        OpsAdminMapper.apply(update, entity);
        changed();
        return OpsAdminMapper.toAdmin(entity);
    }

    /** Refuses while connections still use the node, naming them, so nothing disappears by surprise. */
    public void deleteNode(String key) {
        var entity = existing(nodes, key, "ops node");
        var connected = edges.findAllBySourceOrTargetOrderBySortOrderAsc(key, key);
        if (!connected.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "node '" + key + "' still has connections: "
                    + connected.stream().map(OpsAdminMapper::id).collect(Collectors.joining(", ")));
        }
        nodes.delete(entity);
        // Projects may still show this node's status: let the database say so now, as a 409.
        nodes.flush();
        changed();
    }

    @Transactional(readOnly = true)
    public List<AdminEdge> edges() {
        return edges.findAllByOrderBySortOrderAsc().stream().map(OpsAdminMapper::toAdmin).toList();
    }

    @Transactional(readOnly = true)
    public AdminEdge edge(String id) {
        return OpsAdminMapper.toAdmin(existing(edges, id, "connection"));
    }

    public AdminEdge createEdge(AdminEdge created) {
        ensureNew(edges, created.id(), "connection");
        checkEnds(created);
        var entity = OpsAdminMapper.newEdge(created.id());
        OpsAdminMapper.apply(created, entity);
        edges.save(entity);
        changed();
        return OpsAdminMapper.toAdmin(entity);
    }

    public AdminEdge updateEdge(String id, AdminEdge update) {
        sameId(id, update.id());
        var entity = existing(edges, id, "connection");
        checkEnds(update);
        OpsAdminMapper.apply(update, entity);
        changed();
        return OpsAdminMapper.toAdmin(entity);
    }

    public void deleteEdge(String id) {
        edges.delete(existing(edges, id, "connection"));
        changed();
    }

    /** Moves services; if one id is unknown, nothing moves. */
    public void saveLayout(LayoutUpdate layout) {
        for (var position : layout.positions()) {
            requireNode(position.id());
        }
        for (var position : layout.positions()) {
            OpsAdminMapper.move(nodes.findById(position.id()).orElseThrow(), position.x(), position.y());
        }
        changed();
    }

    private void checkEnds(AdminEdge edge) {
        requireNode(edge.source());
        requireNode(edge.target());
    }

    private void requireNode(String key) {
        if (!nodes.existsById(key)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "no ops node '" + key + "'");
        }
    }

    private void changed() {
        events.publishEvent(new ContentChanged("ops", clock.instant()));
    }
}
