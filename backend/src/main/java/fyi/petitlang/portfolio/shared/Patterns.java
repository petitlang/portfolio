package fyi.petitlang.portfolio.shared;

/** Formats the admin API checks; the database checks the same ones. */
public final class Patterns {

    /** Ids and slugs: lower-case letters, digits and dashes. */
    public static final String ID = "^[a-z0-9-]+$";
    public static final String YEAR_MONTH = "^\\d{4}-\\d{2}$";
    public static final String YEAR = "^\\d{4}$";
    public static final String HTTPS_URL = "^https://\\S+$";
    /** An in-site path such as /images/me.webp. */
    public static final String SITE_PATH = "^/\\S*$";

    private Patterns() {
    }
}
