package fyi.petitlang.portfolio.project;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;

/** A demo visitors can open, or a write-up of past work. */
@Schema(enumAsRef = true)
public enum ProjectKind {
    LIVE_DEMO("live-demo"),
    CASE_STUDY("case-study");

    private final String value;

    ProjectKind(String value) {
        this.value = value;
    }

    @JsonValue
    public String value() {
        return value;
    }

    public static ProjectKind fromValue(String value) {
        return Arrays.stream(values())
                .filter(k -> k.value.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("kind must be live-demo or case-study"));
    }
}
