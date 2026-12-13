package fyi.petitlang.portfolio.ops;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;

/** What role a service plays in the diagram; mirrors {@code NodeKind} in types.ts. */
@Schema(enumAsRef = true)
public enum NodeKind {
    EDGE("edge"),
    BACKEND("backend"),
    DATABASE("database"),
    MONITORING("monitoring"),
    DEMO("demo"),
    EXTERNAL("external");

    private final String value;

    NodeKind(String value) {
        this.value = value;
    }

    @JsonValue
    public String value() {
        return value;
    }

    public static NodeKind fromValue(String value) {
        return Arrays.stream(values())
                .filter(k -> k.value.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("unknown node kind " + value));
    }
}
