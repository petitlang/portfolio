package fyi.petitlang.portfolio.ops.internal;

import fyi.petitlang.portfolio.ops.SeriesPoint;
import fyi.petitlang.portfolio.ops.Uptime;
import java.sql.Timestamp;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

/** Aggregates over check results, done by PostgreSQL. */
@Component
public class OpsQueries {

    private final JdbcTemplate jdbc;

    OpsQueries(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    /** Share of good checks per checked node since {@code from}, in diagram order. */
    public List<Uptime> uptime(Instant from, int days) {
        return jdbc.query("""
                select p.node_key, count(*) filter (where p.ok) * 100.0 / count(*) as percent
                from probe_result p join ops_node n on n.key = p.node_key
                where p.checked_at >= ?
                group by p.node_key, n.sort_order
                order by n.sort_order
                """,
                (rs, i) -> new Uptime(rs.getString(1), Math.round(rs.getDouble(2) * 100) / 100.0, days),
                Timestamp.from(from));
    }

    /** Average latency of good checks, one point per {@code step}, aligned on the clock. */
    public List<SeriesPoint> latency(String nodeKey, Instant from, Instant to, Duration step) {
        return jdbc.query("""
                select date_bin(cast(? as interval), checked_at, timestamptz '1970-01-01 00:00:00+00') as bucket,
                       avg(latency_ms) as v
                from probe_result
                where node_key = ? and ok and checked_at >= ? and checked_at <= ?
                group by bucket
                order by bucket
                """,
                (rs, i) -> new SeriesPoint(rs.getTimestamp(1).toInstant(), rs.getDouble(2)),
                step.toSeconds() + " seconds", nodeKey, Timestamp.from(from), Timestamp.from(to));
    }
}
