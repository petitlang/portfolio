package fyi.petitlang.portfolio.ops;

import fyi.petitlang.portfolio.ops.internal.OpsNodeRepository;
import org.springframework.stereotype.Service;

/** What other modules may ask about ops nodes. */
@Service
public class OpsNodes {

    private final OpsNodeRepository nodes;

    OpsNodes(OpsNodeRepository nodes) {
        this.nodes = nodes;
    }

    public boolean exists(String key) {
        return nodes.existsById(key);
    }
}
