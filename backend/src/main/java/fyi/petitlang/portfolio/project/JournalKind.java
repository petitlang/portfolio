package fyi.petitlang.portfolio.project;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;

/** What a step of a project's journal was about. */
@Schema(enumAsRef = true)
public enum JournalKind {
    FEEDBACK("feedback"),
    PROBLEM("problem"),
    DECISION("decision"),
    MILESTONE("milestone");

    private final String value;

    JournalKind(String value) {
        this.value = value;
    }

    @JsonValue
    public String value() {
        return value;
    }

    public static JournalKind fromValue(String value) {
        return Arrays.stream(values())
                .filter(k -> k.value.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException(
                        "kind must be feedback, problem, decision or milestone"));
    }
}
