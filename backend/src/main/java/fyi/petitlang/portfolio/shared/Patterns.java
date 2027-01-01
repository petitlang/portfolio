package fyi.petitlang.portfolio.shared;

/** Formats the admin API checks; the database checks the same ones. */
public final class Patterns {

    /** Ids and slugs: lower-case letters, digits and dashes. */
    public static final String ID = "^[a-z0-9-]+$";
    /** Words of lower-case letters and digits joined by single dashes: the last part of a journal entry's address. */
    public static final String DASHED_WORDS = "^[a-z0-9]+(-[a-z0-9]+)*$";
    /** YYYY-MM-DD or YYYY-MM. */
    public static final String DAY_OR_MONTH = "^\\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\\d|3[01]))?$";
    public static final String YEAR_MONTH = "^\\d{4}-\\d{2}$";
    public static final String YEAR = "^\\d{4}$";
    public static final String HTTPS_URL = "^https://\\S+$";
    /** An in-site path such as /images/me.webp. */
    public static final String SITE_PATH = "^/\\S*$";
    /** An in-site path, or an absolute address over https. */
    public static final String SITE_PATH_OR_HTTPS_URL = "^(https://\\S+|/\\S*)$";

    private Patterns() {
    }
}
