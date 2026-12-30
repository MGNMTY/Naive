// The master roadmap index (D12 "The master roadmap" point 7, EE-418): docs/master/roadmap/README.md, generated, never
// edited (its header says "Do not edit"). Per product in the plan's order (a "## <product title>" section), its phases
// with their reads and exit rows, and the items in the order derive gives with their states. An item reads done only when
// it says itself that its scope is built (closed_by, its views, or an accepted output that is all it covers), and
// otherwise in progress with its merged builds counted. Then, last, "## Waits on a person": items waiting on or
// accepting from a person with no answer, and every owed read in plan.json with no
// answer. Linked from the master design's README; test.ts runs `--check`.
//
//   node packages/daedalus/scripts/roadmap-index.ts [--check]
import { join } from "node:path";
import { Effect } from "effect";
import { PATTERNS } from "../../effect-base/src/standard-names.ts";
import { NodeFs, Files } from "../../effect-base/src/fs.ts";
import { handOver, runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";
import type { PhaseRead } from "./roadmap-exit.ts";
import { openText, roadmapState, type Item, type ItemState, type PhaseState, type Roadmap } from "./roadmap-state.ts";
import { repository } from "../src/where.ts";

export const INDEX = "docs/master/roadmap/README.md";

/** What the index calls a state: the gate state, or "in progress" for work that passes every gate and is not closed. */
export type Shown<S extends string> = S | "in progress";

/** The state the index shows for an item. Pure. */
export function shownItem(i: ItemState): Shown<ItemState["state"]> {
  return i.state === "done" && i.unclosed !== null ? "in progress" : i.state;
}

/** The state the index shows for a phase: in progress where it would read built, exit-unmet or done over an item in progress. Pure. */
export function shownPhase(p: PhaseState): Shown<PhaseRead> {
  const late = p.state === "built" || p.state === "exit-unmet" || p.state === "done";
  return late && p.items.some((i) => shownItem(i) === "in progress") ? "in progress" : p.state;
}

const itemLine = (i: ItemState): string => {
  const shown = shownItem(i);
  const until = shown === "in progress" ? `, ${openText(i)}` : shown === "standing" ? ", never ends" : i.data.gate ? `, until ${i.data.gate}` : "";
  return `- \`${i.id}\`: ${quoted(i.title)} (${shown}${until})`;
};

/** The items that wait on or accept from a person with no answer yet, in the items' order. Pure. */
function waitingItems(items: readonly Item[]): string[] {
  const out: string[] = [];
  for (const i of items) {
    if (i.waits_on && !i.waits_on.answered_by) out.push(`- \`${i.id}\` waits on ${i.waits_on.person} for ${quoted(i.waits_on.for)}`);
    if (i.accepts && !i.accepts.answered_by) out.push(`- \`${i.id}\` waits on ${i.accepts.person} to accept ${quoted(i.accepts.output)}`);
  }
  return out;
}


/** Text copied from the plan, with standard-shaped names (ISO/IEC/IEEE 15288 and the like) in code spans: the index is
 * generated, so it cannot carry a ref link a person would add, and the citations check reads no code span. Pure. */
const quoted = (s: string): string => {
  let out = s.replace(/`/g, "'");
  for (const p of PATTERNS) out = out.replace(new RegExp(p.re.source, "g"), (m) => "`" + m + "`");
  return out;
};

/** The index's text for a plan and its derived phases. Pure. */
export function roadmapIndex(r: Roadmap, phases: readonly PhaseState[]): string {
  const products = r.plan.products ?? [{ id: "naive", title: "Naive" }];
  const out = [
    "# The master roadmap",
    "",
    "Do not edit: generated from the plan in `docs/master/roadmap/` by `node packages/daedalus/scripts/roadmap-index.ts`. States and order are derived on every read.",
    "",
  ];
  for (const product of products) {
    out.push(`## ${quoted(product.title)}`, "");
    for (const p of phases.filter((p) => p.product === product.id)) {
      out.push(`### ${p.phase}. ${quoted(p.title)}: ${shownPhase(p)}`, "");
      for (const e of p.exit) out.push(`- exit: ${quoted(e.capability)}, level ${e.level} (${quoted(e.evidence)}), ${e.met_by ? `met by ${e.met_by}` : "unmet"}`);
      if (p.exit.length) out.push("");
      for (const i of p.items) out.push(itemLine(i));
      if (p.items.length) out.push("");
    }
  }
  out.push("## Waits on a person", "");
  const waits = [
    ...(r.plan.owed_reads ?? []).filter((o) => !o.answered_by).map((o) => `- owed read ${o.decision}: ${quoted(o.what)}`),
    ...waitingItems(r.items),
  ];
  out.push(...(waits.length ? waits : ["- nothing waits on a person"]), "");
  return out.join("\n");
}

if (import.meta.url === startedAs()) {
  const root = repository();
  const check = process.argv.slice(2).includes("--check");
  const program = Effect.gen(function* () {
    const { roadmap, phases } = yield* roadmapState(root, "HEAD");
    const text = roadmapIndex(roadmap, phases);
    const fs = yield* Files;
    const path = join(root, INDEX);
    if (!check) {
      yield* fs.writeText(path, text);
      console.log(`wrote ${INDEX}`);
      return;
    }
    const committed = (yield* fs.exists(path)) ? yield* fs.readText(path) : "";
    if (handOver(committed === text ? [] : [`${INDEX} is not the generated master roadmap index. Regenerate it with: node packages/daedalus/scripts/roadmap-index.ts`])) return;
    if (committed === text) { console.log(`pass  ${INDEX} is the generated master roadmap index`); return; }
    console.log(`FAIL  ${INDEX} is not the generated master roadmap index. Regenerate it with: node packages/daedalus/scripts/roadmap-index.ts`);
    process.exitCode = 1;
  }).pipe(Effect.provide(NodeFs));
  await runMain(program);
}
