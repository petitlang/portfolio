package fyi.petitlang.portfolio.ops;

import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

/** Admin edits of the ops diagram: services, connections and layout. */
@RestController
@RequestMapping("/api/v1/admin/ops")
class OpsAdminController {

    private final OpsAdminService admin;

    OpsAdminController(OpsAdminService admin) {
        this.admin = admin;
    }

    @GetMapping("/nodes")
    List<AdminNode> nodes() {
        return admin.nodes();
    }

    @GetMapping("/nodes/{key}")
    AdminNode node(@PathVariable String key) {
        return admin.node(key);
    }

    @PostMapping("/nodes")
    @ResponseStatus(HttpStatus.CREATED)
    AdminNode createNode(@Valid @RequestBody AdminNode node) {
        return admin.createNode(node);
    }

    @PutMapping("/nodes/{key}")
    AdminNode updateNode(@PathVariable String key, @Valid @RequestBody AdminNode node) {
        return admin.updateNode(key, node);
    }

    @DeleteMapping("/nodes/{key}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteNode(@PathVariable String key) {
        admin.deleteNode(key);
    }

    @GetMapping("/edges")
    List<AdminEdge> edges() {
        return admin.edges();
    }

    @GetMapping("/edges/{id}")
    AdminEdge edge(@PathVariable String id) {
        return admin.edge(id);
    }

    @PostMapping("/edges")
    @ResponseStatus(HttpStatus.CREATED)
    AdminEdge createEdge(@Valid @RequestBody AdminEdge edge) {
        return admin.createEdge(edge);
    }

    @PutMapping("/edges/{id}")
    AdminEdge updateEdge(@PathVariable String id, @Valid @RequestBody AdminEdge edge) {
        return admin.updateEdge(id, edge);
    }

    @DeleteMapping("/edges/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void deleteEdge(@PathVariable String id) {
        admin.deleteEdge(id);
    }

    @PutMapping("/layout")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void saveLayout(@Valid @RequestBody LayoutUpdate layout) {
        admin.saveLayout(layout);
    }
}
