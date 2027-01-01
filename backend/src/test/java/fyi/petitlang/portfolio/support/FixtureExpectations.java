package fyi.petitlang.portfolio.support;

import fyi.petitlang.portfolio.shared.Lang;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;
import tools.jackson.databind.node.ArrayNode;
import tools.jackson.databind.node.ObjectNode;

/**
 * What the public API must return, built straight from frontend/content/*.json
 * with the same rules as frontend/src/lib/content/fixture-source.ts: every
 * translated field localized, experiences and education newest first, skills
 * and projects by sortOrder, sortOrder itself dropped.
 */
public final class FixtureExpectations {

    private static final JsonMapper JSON = JsonMapper.builder().build();
    private static final Path CONTENT = Path.of("..", "frontend", "content");

    private FixtureExpectations() {
    }

    public static JsonNode read(String name) {
        try {
            return JSON.readTree(Files.readString(CONTENT.resolve(name + ".json")));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    static String code(Lang lang) {
        return lang.name().toLowerCase(Locale.ROOT);
    }

    /** The text of a {"fr","en","zh"} object in one language. */
    static String loc(JsonNode i18n, Lang lang) {
        return i18n.get(code(lang)).asString();
    }

    static ArrayNode locAll(JsonNode i18nArray, Lang lang) {
        ArrayNode out = JSON.createArrayNode();
        i18nArray.values().forEach(t -> out.add(loc(t, lang)));
        return out;
    }

    static List<JsonNode> list(JsonNode array) {
        List<JsonNode> items = new ArrayList<>();
        array.values().forEach(items::add);
        return items;
    }

    static final Comparator<JsonNode> NEWEST_FIRST =
            Comparator.comparing((JsonNode n) -> n.get("start").asString()).reversed();

    static final Comparator<JsonNode> BY_SORT_ORDER = Comparator.comparingInt(n -> n.get("sortOrder").asInt());

    public static JsonNode profilePage(Lang lang) {
        ObjectNode page = JSON.createObjectNode();
        page.set("profile", profile(lang));

        ArrayNode experiences = page.putArray("experiences");
        list(read("experience")).stream().sorted(NEWEST_FIRST).forEach(e -> {
            ObjectNode o = experiences.addObject();
            o.put("id", e.get("id").asString());
            o.put("organization", e.get("organization").asString());
            o.put("organizationNote", loc(e.get("organizationNote"), lang));
            o.put("role", loc(e.get("role"), lang));
            o.put("location", loc(e.get("location"), lang));
            o.put("start", e.get("start").asString());
            o.set("end", e.get("end"));
            o.set("bullets", locAll(e.get("bullets"), lang));
        });

        ArrayNode education = page.putArray("education");
        list(read("education")).stream().sorted(NEWEST_FIRST).forEach(e -> {
            ObjectNode o = education.addObject();
            o.put("id", e.get("id").asString());
            o.put("school", e.get("school").asString());
            o.put("degree", loc(e.get("degree"), lang));
            o.put("detail", loc(e.get("detail"), lang));
            o.put("start", e.get("start").asString());
            o.put("end", e.get("end").asString());
        });

        ArrayNode skills = page.putArray("skills");
        list(read("skills")).stream().sorted(BY_SORT_ORDER).forEach(s -> {
            ObjectNode o = skills.addObject();
            o.put("id", s.get("id").asString());
            o.put("name", loc(s.get("name"), lang));
            o.set("items", s.get("items"));
        });
        return page;
    }

    /** The ops diagram; every node "unknown" until monitoring reports. */
    public static JsonNode opsTopology(Lang lang) {
        JsonNode ops = read("ops-topology");
        ObjectNode out = JSON.createObjectNode();
        ArrayNode nodes = out.putArray("nodes");
        ops.get("nodes").values().forEach(n -> {
            ObjectNode o = nodes.addObject();
            o.put("id", n.get("id").asString());
            o.put("label", loc(n.get("label"), lang));
            o.put("sublabel", loc(n.get("sublabel"), lang));
            o.put("description", loc(n.get("description"), lang));
            o.set("kind", n.get("kind"));
            o.set("publicUrl", n.get("publicUrl"));
            o.set("position", n.get("position"));
            o.put("status", "unknown");
        });
        ArrayNode edges = out.putArray("edges");
        ops.get("edges").values().forEach(e -> {
            ObjectNode o = edges.addObject();
            o.put("id", e.get("id").asString());
            o.put("source", e.get("source").asString());
            o.put("target", e.get("target").asString());
            o.put("label", loc(e.get("label"), lang));
        });
        return out;
    }

    /** Every project in sortOrder, as ProjectSummary. */
    public static JsonNode projects(Lang lang) {
        ArrayNode out = JSON.createArrayNode();
        list(read("projects")).stream().sorted(BY_SORT_ORDER).forEach(p -> out.add(summary(p, lang)));
        return out;
    }

    public static List<String> projectSlugs() {
        return list(read("projects")).stream().map(p -> p.get("slug").asString()).toList();
    }

    /** One project as ProjectDetail. */
    public static JsonNode project(String slug, Lang lang) {
        JsonNode p = list(read("projects")).stream()
                .filter(x -> x.get("slug").asString().equals(slug))
                .findFirst()
                .orElseThrow();
        ObjectNode o = summary(p, lang);
        o.put("role", loc(p.get("role"), lang));
        o.put("context", loc(p.get("context"), lang));
        ArrayNode sections = o.putArray("sections");
        p.get("sections").values().forEach(s -> {
            ObjectNode so = sections.addObject();
            so.put("heading", loc(s.get("heading"), lang));
            so.set("paragraphs", locAll(s.get("paragraphs"), lang));
        });
        ArrayNode metrics = o.putArray("metrics");
        p.get("metrics").values().forEach(m -> {
            ObjectNode mo = metrics.addObject();
            mo.put("label", loc(m.get("label"), lang));
            mo.put("value", loc(m.get("value"), lang));
        });
        ArrayNode screenshots = o.putArray("screenshots");
        p.get("screenshots").values().forEach(s -> {
            ObjectNode so = screenshots.addObject();
            so.put("src", s.get("src").asString());
            so.put("alt", loc(s.get("alt"), lang));
        });
        o.set("repoUrl", p.get("repoUrl"));
        o.set("team", p.get("team"));
        o.set("confidential", p.get("confidential"));
        return o;
    }

    /** A project's journal in sortOrder, as JournalEntrySummary. */
    public static JsonNode journal(String projectSlug, Lang lang) {
        ArrayNode out = JSON.createArrayNode();
        journalEntries(projectSlug).forEach(e -> out.add(journalSummary(e, lang)));
        return out;
    }

    public static List<String> journalEntryIds(String projectSlug) {
        return journalEntries(projectSlug).stream().map(e -> e.get("id").asString()).toList();
    }

    /** One step as JournalEntry; what journal.json leaves null stays null. */
    public static JsonNode journalEntry(String projectSlug, String id, Lang lang) {
        JsonNode e = journalEntries(projectSlug).stream()
                .filter(x -> x.get("id").asString().equals(id))
                .findFirst()
                .orElseThrow();
        ObjectNode o = journalSummary(e, lang);
        for (String story : List.of("situation", "reasoning", "action", "result", "lesson")) {
            if (e.get(story).isNull()) {
                o.putNull(story);
            } else {
                o.put(story, loc(e.get(story), lang));
            }
        }
        o.set("highlight", localized(e.get("highlight"), lang));
        o.set("images", localized(e.get("images"), lang));
        o.set("links", localized(e.get("links"), lang));
        o.set("tags", e.get("tags"));
        return o;
    }

    private static List<JsonNode> journalEntries(String projectSlug) {
        return list(read("journal")).stream()
                .filter(e -> e.get("projectSlug").asString().equals(projectSlug))
                .sorted(BY_SORT_ORDER)
                .toList();
    }

    private static ObjectNode journalSummary(JsonNode e, Lang lang) {
        ObjectNode o = JSON.createObjectNode();
        o.put("id", e.get("id").asString());
        o.set("date", e.get("date"));
        o.set("kind", e.get("kind"));
        o.put("title", loc(e.get("title"), lang));
        o.put("gist", loc(e.get("gist"), lang));
        return o;
    }

    /** The same value with every {"fr","en","zh"} object inside it replaced by its text. */
    private static JsonNode localized(JsonNode node, Lang lang) {
        if (node.isArray()) {
            ArrayNode out = JSON.createArrayNode();
            node.values().forEach(v -> out.add(localized(v, lang)));
            return out;
        }
        if (!node.isObject()) {
            return node;
        }
        if (node.has("fr")) {
            return JSON.getNodeFactory().stringNode(loc(node, lang));
        }
        ObjectNode out = JSON.createObjectNode();
        node.propertyNames().forEach(name -> out.set(name, localized(node.get(name), lang)));
        return out;
    }

    private static ObjectNode summary(JsonNode p, Lang lang) {
        ObjectNode o = JSON.createObjectNode();
        o.put("slug", p.get("slug").asString());
        o.put("title", loc(p.get("title"), lang));
        o.put("tagline", loc(p.get("tagline"), lang));
        o.put("period", loc(p.get("period"), lang));
        o.set("categories", p.get("categories"));
        o.set("tags", p.get("tags"));
        o.set("kind", p.get("kind"));
        o.set("featured", p.get("featured"));
        o.set("demoUrl", p.get("demoUrl"));
        o.set("demoAccess", p.get("demoAccess"));
        o.set("opsNodeId", p.get("opsNodeId"));
        return o;
    }

    private static ObjectNode profile(Lang lang) {
        JsonNode p = read("profile");
        ObjectNode o = JSON.createObjectNode();
        o.put("fullName", p.get("fullName").asString());
        o.put("headline", loc(p.get("headline"), lang));
        o.put("about", loc(p.get("about"), lang));
        o.put("location", loc(p.get("location"), lang));
        o.put("openTo", loc(p.get("openTo"), lang));
        o.put("email", p.get("email").asString());
        o.put("phone", p.get("phone").asString());
        o.put("linkedinUrl", p.get("linkedinUrl").asString());
        o.put("githubUrl", p.get("githubUrl").asString());
        JsonNode photo = p.get("photo");
        if (photo.isNull()) {
            o.putNull("photo");
        } else {
            ObjectNode ph = o.putObject("photo");
            ph.put("src", photo.get("src").asString());
            ph.put("alt", loc(photo.get("alt"), lang));
        }
        ArrayNode languages = o.putArray("languages");
        p.get("languages").values().forEach(l -> {
            ObjectNode lo = languages.addObject();
            lo.put("name", loc(l.get("name"), lang));
            lo.put("level", loc(l.get("level"), lang));
        });
        return o;
    }
}
