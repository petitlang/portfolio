package fyi.petitlang.portfolio.shared;

import com.fasterxml.jackson.annotation.JsonValue;
import java.util.Locale;
import org.jspecify.annotations.Nullable;

/** The site's three languages, written {@code fr}, {@code en}, {@code zh} in URLs. */
public enum Lang {
    FR, EN, ZH;

    /** The spelling used in URLs: fr, en or zh. */
    @JsonValue
    public String code() {
        return name().toLowerCase(Locale.ROOT);
    }

    /** Reads {@code ?lang=}: absent means French; anything but the three exact codes is refused. */
    public static Lang fromParam(@Nullable String value) {
        if (value == null) {
            return FR;
        }
        return switch (value) {
            case "fr" -> FR;
            case "en" -> EN;
            case "zh" -> ZH;
            default -> throw new IllegalArgumentException("lang must be one of fr, en, zh");
        };
    }
}
