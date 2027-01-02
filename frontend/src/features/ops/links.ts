import type { OpsTopology, ProjectSummary } from "@/lib/content/types";

const withoutEndSlash = (url: string | null) => url?.replace(/\/+$/, "");

/**
 * The topology with only the links meant for visitors. A service that runs a
 * project is linked only while that project shows it as its demo; a service
 * that belongs to no project keeps its link. Used when the page is built, so
 * an address that is not linked never reaches the browser.
 */
export function withVisitorLinks(
  topology: OpsTopology,
  projects: Pick<ProjectSummary, "opsNodeId" | "demoUrl">[],
): OpsTopology {
  return {
    ...topology,
    nodes: topology.nodes.map((node) => {
      const own = projects.filter((p) => p.opsNodeId === node.id);
      const url = withoutEndSlash(node.publicUrl);
      const linked =
        own.length === 0 || own.some((p) => withoutEndSlash(p.demoUrl) === url);
      return linked ? node : { ...node, publicUrl: null };
    }),
  };
}
