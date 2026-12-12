package fyi.petitlang.portfolio.shared;

import org.jspecify.annotations.Nullable;

/** The site's three languages, written {@code fr}, {@code en}, {@code zh} in URLs. */
public enum Lang {
    FR, EN, ZH;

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
