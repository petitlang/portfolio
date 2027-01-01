import type {
  Education,
  Experience,
  JournalEntry,
  JournalEntrySummary,
  OpsTopology,
  Profile,
  ProjectDetail,
  ProjectSummary,
  SkillGroup,
} from "@/lib/content/types";
import type { components } from "./schema";

/*
 * Compile-time guard: `pnpm typecheck` fails as soon as the API contract
 * (contracts/openapi.json → schema.d.ts) and the content types in
 * types.ts stop being the same types.
 */
type Schemas = components["schemas"];
type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
type Assert<T extends true> = T;

export type ContractMatchesContentTypes = [
  Assert<Equal<Schemas["Profile"], Profile>>,
  Assert<Equal<Schemas["Experience"], Experience>>,
  Assert<Equal<Schemas["Education"], Education>>,
  Assert<Equal<Schemas["SkillGroup"], SkillGroup>>,
  Assert<Equal<Schemas["ProjectSummary"], ProjectSummary>>,
  Assert<Equal<Schemas["ProjectDetail"], ProjectDetail>>,
  Assert<Equal<Schemas["JournalEntrySummary"], JournalEntrySummary>>,
  Assert<Equal<Schemas["JournalEntry"], JournalEntry>>,
  Assert<Equal<Schemas["OpsTopology"], OpsTopology>>,
];
