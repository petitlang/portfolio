package fyi.petitlang.portfolio.ops;

import com.fasterxml.jackson.annotation.JsonValue;

/** The light shown next to a service; mirrors {@code NodeStatus} in types.ts. */
public enum NodeStatus {
    UNKNOWN("unknown"),
    UP("up"),
    DEGRADED("degraded"),
    DOWN("down"),
    NOT_DEPLOYED("not-deployed");

    private final String value;

    NodeStatus(String value) {
        this.value = value;
    }

    @JsonValue
    public String value() {
        return value;
    }
}
