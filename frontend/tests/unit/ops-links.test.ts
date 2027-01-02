import { describe, expect, test } from "vitest";
import { withVisitorLinks } from "@/features/ops/links";
import { getContentSource } from "@/lib/content";

const SERVICE = "https://shop.example.com";

/** The link left on a service at SERVICE, given the demos of its projects. */
async function linkWith(...demoUrls: (string | null)[]) {
  const [node] = (await getContentSource().getOpsTopology("en")).nodes;
  const { nodes } = withVisitorLinks(
    { edges: [], nodes: [{ ...node, id: "shop", publicUrl: SERVICE }] },
    demoUrls.map((demoUrl) => ({ opsNodeId: "shop", demoUrl })),
  );
  return nodes[0].publicUrl;
}

describe("which services the ops panel links to", () => {
  test("a service that is its project's demo keeps its link", async () => {
    expect(await linkWith(SERVICE)).toBe(SERVICE);
  });

  test("a slash at the end makes no difference", async () => {
    expect(await linkWith(`${SERVICE}/`)).toBe(SERVICE);
  });

  test("a service whose project shows its demo elsewhere loses its link", async () => {
    expect(await linkWith("https://prototype.example.com")).toBeNull();
  });

  test("a service whose project has no demo loses its link", async () => {
    expect(await linkWith(null)).toBeNull();
  });

  test("one project that shows the service as its demo is enough", async () => {
    expect(await linkWith("https://prototype.example.com", SERVICE)).toBe(
      SERVICE,
    );
  });

  test("a service that belongs to no project keeps its link", async () => {
    expect(await linkWith()).toBe(SERVICE);
  });

  test("on this site only agendax-test loses its link, and nothing else changes", async () => {
    const content = getContentSource();
    const before = await content.getOpsTopology("fr");
    const after = withVisitorLinks(before, await content.getProjects("fr"));
    expect(after).toEqual({
      ...before,
      nodes: before.nodes.map((n) =>
        n.id === "agendax" ? { ...n, publicUrl: null } : n,
      ),
    });
    expect(after.nodes.flatMap((n) => n.publicUrl ?? [])).toEqual([
      "https://petitlang.fyi",
      "https://ctf2.petitlang.fyi",
    ]);
  });
});
