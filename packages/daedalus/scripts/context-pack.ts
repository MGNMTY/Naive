// The context pack per build (EE-415, D11 "Context budget"): what a builder reads, derived from its build record and stored
// nowhere. The pack is the record, its frozen and acceptance tests, the skeleton commit's files, the black box and white
// box of each view it realizes (by heading, never the whole README), the kind contracts it names, the vendored Effect
// files it cites (one export when the citation carries `#<export>`), and the AGENTS.md sections a builder needs. Its size
// is bytes over 4, in tokens. A build whose pack misses an entry or passes BUDGET is not claimable (`packGaps`).
//
//   node packages/daedalus/scripts/context-pack.ts <build> [--json]
//
// It cannot judge whether the pack is enough to build from; the frozen tests and the spec-complete gate do that.
import { Effect } from "effect";
import { join } from "node:path";
import { CannotRun } from "../../naive/src/core/effect/errors.ts";
import { VentureFs } from "../../naive/src/core/effect/fs.ts";
import { NaiveProcess } from "../../naive/src/core/effect/process.ts";
import { runMain } from "../../naive/src/core/effect/run.ts";

/** The most a pack may hold, in tokens, to start (EE-415). */
export const BUDGET = 40_000;

/** The faces of a realized view a builder reads. */
export const VIEW_SECTIONS: readonly string[] = ["Black box", "White box"];

/** The AGENTS.md sections every builder reads. */
export const AGENT_SECTIONS: readonly string[] = ["Pick up a build", "Effect is the foundation", "Commits", "Pull requests and the verifier"];

/** One thing to read: a file, or one section or export of it. */
export interface PackEntry { readonly path: string; readonly anchor: string | null; readonly bytes: number }

/** A build's context pack: what to read, what did not resolve, and its size in tokens. */
export interface Pack { readonly entries: readonly PackEntry[]; readonly missing: readonly string[]; readonly tokens: number }

/** The parts of a build record the pack reads. */
export interface PackRecord {
  readonly id: string;
  readonly realizes: readonly string[];
  readonly spec?: {
    readonly kinds: readonly { readonly kind: string }[];
    readonly effect: readonly string[];
    readonly acceptance: readonly string[];
    readonly frozen: readonly string[];
  };
}

/** What the pack reads from: a file's text by repository path, the view folders by id, the contract path by kind. */
export interface PackSources {
  readonly read: (path: string) => string | undefined;
  readonly folders: ReadonlyMap<string, string>;
  readonly contracts: ReadonlyMap<string, string>;
}

/** The text of the level 2 or 3 section titled `heading` (after an optional number), to the next heading of its level or above, outside fences; null when none. Pure. */
export function sectionOf(markdown: string, heading: string): string | null {
  return null;
}

/** GitHub's anchor for a heading. Pure. */
export function slug(heading: string): string {
  return "";
}

/** Tokens, estimated as bytes over four, rounded up. Pure. */
export function tokensOf(text: string): number {
  return -1;
}

/** Where a spec's vendored Effect citation lives in the repository, and the export it names, if any. Pure. */
export function effectPath(cited: string): { readonly path: string; readonly anchor: string | null } {
  return { path: "", anchor: null };
}

/** A build's context pack. Pure. */
export function contextPack(record: PackRecord, skeletonFiles: readonly string[], sources: PackSources): Pack {
  return { entries: [], missing: ["not built"], tokens: 0 };
}

/** Why a pack keeps its build from being claimed: missing entries, or a size over BUDGET. Pure. */
export function packGaps(pack: Pack): string[] {
  return ["not built"];
}

/** The pack of one build on this checkout (the entry point's work). */
export const buildPack = Effect.fn("context-pack")(function* (root: string, build: string): Effect.fn.Return<Pack, CannotRun, "naive/VentureFs" | "naive/NaiveProcess"> {
  return yield* Effect.fail(new CannotRun({ message: `context pack for ${build} in ${root}: not built` }));
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const build = process.argv[2];
  await runMain(Effect.gen(function* () {
    if (!build || build.startsWith("--")) return yield* Effect.fail(new CannotRun({ message: "usage: context-pack.ts <build> [--json]" }));
    const pack = yield* buildPack(process.cwd(), build);
    console.log(JSON.stringify(pack));
  }));
}
