package fyi.petitlang.portfolio.shared;

import jakarta.validation.constraints.NotBlank;

/** A text in the site's three languages, stored as JSONB {"fr","en","zh"}. Every language is required. */
public record I18nText(@NotBlank String fr, @NotBlank String en, @NotBlank String zh) {

    public String in(Lang lang) {
        return switch (lang) {
            case FR -> fr;
            case EN -> en;
            case ZH -> zh;
        };
    }
}
