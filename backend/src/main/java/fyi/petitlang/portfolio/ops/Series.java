package fyi.petitlang.portfolio.ops;

import java.util.List;

/** A metric of one service over time: latency in ms, CPU and memory in %. */
public record Series(String nodeId, String metric, String unit, List<SeriesPoint> points) {
}
