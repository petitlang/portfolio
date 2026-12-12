package fyi.petitlang.portfolio.shared;

/** A text in the site's three languages, stored as JSONB {"fr","en","zh"}. */
public record I18nText(String fr, String en, String zh) {

    public String in(Lang lang) {
        return fr;
    }
}
