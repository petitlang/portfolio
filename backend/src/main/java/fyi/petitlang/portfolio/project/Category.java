package fyi.petitlang.portfolio.project;

import com.fasterxml.jackson.annotation.JsonValue;
import io.swagger.v3.oas.annotations.media.Schema;
import java.util.Arrays;
import java.util.stream.Collectors;

/** What kind of project something is; mirrors {@code CATEGORIES} in frontend/src/lib/content/types.ts. */
@Schema(enumAsRef = true)
public enum Category {
    WEB("web"),
    JAVA("java"),
    PYTHON("python"),
    AI("ai"),
    EMBEDDED("embedded"),
    SECURITY("security"),
    DISTRIBUTED("distributed"),
    DATA("data"),
    DEVOPS("devops"),
    TESTING("testing");

    private static final String ALLOWED =
            Arrays.stream(values()).map(Category::value).collect(Collectors.joining(", "));

    private final String value;

    Category(String value) {
        this.value = value;
    }

    @JsonValue
    public String value() {
        return value;
    }

    /** Reads {@code ?category=} and stored values; only the exact lower-case names are accepted. */
    public static Category fromValue(String value) {
        return Arrays.stream(values())
                .filter(c -> c.value.equals(value))
                .findFirst()
                .orElseThrow(() -> new IllegalArgumentException("category must be one of " + ALLOWED));
    }
}
