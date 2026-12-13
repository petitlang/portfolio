package fyi.petitlang.portfolio.ops.internal;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import org.jspecify.annotations.Nullable;

/** A period during which a node was down. */
@Entity
@Table(name = "incident")
public class IncidentEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String nodeKey;
    Instant startedAt;
    @Nullable Instant endedAt;
    String cause;

    protected IncidentEntity() {
    }

    IncidentEntity(String nodeKey, Instant startedAt, String cause) {
        this.nodeKey = nodeKey;
        this.startedAt = startedAt;
        this.cause = cause;
    }

    void end(Instant at) {
        this.endedAt = at;
    }
}
