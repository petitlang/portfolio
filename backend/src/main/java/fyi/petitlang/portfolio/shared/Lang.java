package fyi.petitlang.portfolio.shared;

import org.jspecify.annotations.Nullable;

/** The site's three languages. */
public enum Lang {
    FR, EN, ZH;

    public static Lang fromParam(@Nullable String value) {
        return FR;
    }
}
