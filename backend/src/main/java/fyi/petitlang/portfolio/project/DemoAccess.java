package fyi.petitlang.portfolio.project;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;

/** Whether anyone can open a project's demo, or it sits behind a sign-in and access is on request. */
@Schema(enumAsRef = true)
public enum DemoAccess {
    PUBLIC("public"),
    ON_REQUEST("on-request");

    private final String value;

    DemoAccess(String value) {
        this.value = value;
    }

    @JsonValue
    public String value() {
        return value;
    }

    public static DemoAccess fromValue(String value) {
        return Arrays.stream(values())
                .filter(a -> a.value.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("demoAccess must be public or on-request"));
    }
}
