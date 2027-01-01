import { describe, expect, test } from "vitest";
import { htmlLang } from "@/i18n/routing";
import { CATEGORIES, JOURNAL_KINDS } from "@/lib/content/types";
import en from "../../messages/en.json";
import fr from "../../messages/fr.json";
import zh from "../../messages/zh.json";

function keys(obj: object, prefix = ""): string[] {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`],
  );
}

describe("messages", () => {
  test("messages have identical key sets", () => {
    const frKeys = keys(fr).sort();
    expect(keys(en).sort()).toEqual(frKeys);
    expect(keys(zh).sort()).toEqual(frKeys);
  });

  test("no message is empty", () => {
    for (const [name, m] of Object.entries({ fr, en, zh })) {
      const flat = keys(m);
      for (const k of flat) {
        const value = k
          .split(".")
          .reduce<unknown>(
            (o, part) => (o as Record<string, unknown>)[part],
            m,
          );
        expect(String(value).length, `${name}:${k}`).toBeGreaterThan(0);
      }
    }
  });
});

describe("ops panel intro", () => {
  // The API is live: the intro must not promise live status for later.
  test.each([
    ["fr", fr, "quand l'API sera en ligne"],
    ["en", en, "once the API is online"],
    ["zh", zh, "后端上线后"],
  ])("%s no longer says live status will come later", (_, messages, stale) => {
    expect(messages.ops.intro).not.toContain(stale);
  });
});

describe("demos on request", () => {
  test.each([
    [
      "fr",
      fr,
      "Accès sur demande",
      "Démo protégée : écrivez-moi pour obtenir un accès.",
    ],
    ["en", en, "Access on request", "Protected demo: email me for access."],
    ["zh", zh, "需申请访问", "受保护的演示：发邮件给我获取访问权限。"],
  ])(
    "%s marks the demo and says how to ask for access",
    (_, messages, marker, note) => {
      expect(messages).toHaveProperty("demoAccess.onRequest", marker);
      expect(messages).toHaveProperty("demoAccess.note", note);
    },
  );
});

describe("category labels", () => {
  test("every category has a label in every language", () => {
    for (const messages of [fr, en, zh]) {
      expect(Object.keys(messages.categories).sort()).toEqual(
        [...CATEGORIES].sort(),
      );
    }
  });
});

describe("journal labels", () => {
  test.each([
    ["fr", fr, "Journal de bord"],
    ["en", en, "Build journal"],
    ["zh", zh, "开发日记"],
  ])("%s names the journal and every kind of entry", (_, messages, name) => {
    expect(messages).toHaveProperty("journal.title", name);
    const { kinds } = (messages as { journal?: { kinds: object } }).journal ?? {
      kinds: {},
    };
    expect(Object.keys(kinds).sort()).toEqual([...JOURNAL_KINDS].sort());
  });
});

describe("htmlLang", () => {
  test("maps zh to zh-Hans and keeps fr/en", () => {
    expect(htmlLang("zh")).toBe("zh-Hans");
    expect(htmlLang("fr")).toBe("fr");
    expect(htmlLang("en")).toBe("en");
  });
});
