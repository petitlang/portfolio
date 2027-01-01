package fyi.petitlang.portfolio.project;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;

/** Whether visitors can read a journal entry. Only the admin sees drafts. */
@Schema(enumAsRef = true)
public enum JournalStatus {
    DRAFT("draft"),
    PUBLISHED("published");

    private final String value;

    JournalStatus(String value) {
        this.value = value;
    }

    @JsonValue
    public String value() {
        return value;
    }

    public static JournalStatus fromValue(String value) {
        return Arrays.stream(values())
                .filter(s -> s.value.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("status must be draft or published"));
    }
}
