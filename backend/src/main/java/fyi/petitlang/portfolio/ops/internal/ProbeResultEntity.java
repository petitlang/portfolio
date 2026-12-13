package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.ProbeOutcome;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.Instant;
import org.jspecify.annotations.Nullable;

/** One check of one node, kept for 30 days. */
@Entity
@Table(name = "probe_result")
public class ProbeResultEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String nodeKey;
    Instant checkedAt;
    boolean ok;
    int latencyMs;
    @Nullable Integer httpStatus;
    @Nullable String failure;

    protected ProbeResultEntity() {
    }

    ProbeResultEntity(String nodeKey, Instant checkedAt, ProbeOutcome outcome) {
        this.nodeKey = nodeKey;
        this.checkedAt = checkedAt;
        this.ok = outcome.ok();
        this.latencyMs = (int) Math.min(Integer.MAX_VALUE, outcome.latency().toMillis());
        this.httpStatus = outcome.httpStatus();
        this.failure = outcome.failure();
    }
}
