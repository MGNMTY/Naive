// What must exist before anybody designs, and what refuses a design that skipped it (EE-556 and the decision this ships with).
// pstack asks for these in front of `architect`: figure-it-out's finish line that can fail, `how` for what is touched, `why`
// for what was decided, and a prototype used as its user would. Pure: check-groundwork.ts reads the world for it.
import { Schema } from "effect";
import type { Design, Layer, Proof } from "../standard/shape.ts";
import { layersOf } from "../standard/shape.ts";
import type { Recording } from "./use.ts";

/** The look back taken when the design was started: what its finish line said then, and which decisions it had to answer. */
export const Before = Schema.Struct({
  commit: Schema.String, at: Schema.String,
  /** The design's words the decisions were found from, as a hash. Words that changed ask for a new look. */
  words: Schema.String,
  done: Schema.Array(Schema.Struct({ command: Schema.Array(Schema.String), exit: Schema.NullOr(Schema.Number), said: Schema.String })),
  decisions: Schema.Array(Schema.Struct({ id: Schema.String, decision: Schema.String })),
});
export type Before = typeof Before.Type;

export type Rule = "no running code" | "finish line" | "layers" | "earlier decision" | "used as a person";
export interface Finding { readonly rule: Rule; readonly message: string }

/** A file that imports, or is imported by, a file the design lives in, with the layer it belongs to. */
export interface Neighbour { readonly file: string; readonly of: string; readonly layer: Layer }

/** What the repository holds about one design. */
export interface World {
  readonly before: Before | null;
  readonly words: string;
  readonly files: ReadonlySet<string>;
  readonly neighbours: readonly Neighbour[];
  /** Every decision now, with whether it is in force and what it replaces. */
  readonly decisions: ReadonlyMap<string, { readonly inForce: boolean; readonly supersedes: readonly string[] }>;
  /** Each recording by its path; null when it is not there or is not one. And the steps its use has now. */
  readonly recordings: ReadonlyMap<string, { readonly recording: Recording; readonly steps: readonly string[] | null } | null>;
}

/** What a person must have done for each of these layers to say it was used. */
const HANDS: Partial<Record<Layer, { readonly step: Recording["steps"][number]["step"]; readonly says: string }>> = {
  harness: { step: "Type", says: "typed a command" }, screens: { step: "Open", says: "opened a page" },
  records: { step: "Row", says: "read the row in Postgres" }, runtime: { step: "Kill", says: "killed it halfway" },
};

/** What a design says, one statement each, without what it says about decisions, which would find only the ones it names. Pure. */
export function statementsIn(d: Design): string[] {
  return [
    d.id, ...d.requirements.map((r) => r.says), ...Object.values(d.plumbing).map((p) => p.name), ...d.groundwork.usedAs.map((u) => u.who),
    ...d.groundwork.touches.flatMap((t) => ("passes" in t ? t.passes : [])),
  ];
}

/** A proof that can run today: one that waits for a service nobody has given us cannot. */
const isRun = (p: Proof): boolean => "run" in p && !("waitsFor" in p);
const line = (command: readonly string[]): string => command.join(" ");
const files = (command: readonly string[]): string[] => command.filter((w) => /^[\w.@-]+\/.*\.\w+$/.test(w));
/** A command that did not start says nothing about whether the thing is done. */
const neverRan = (d: Before["done"][number]): boolean => d.exit === null || d.exit === 126 || d.exit === 127 || /ERR_MODULE_NOT_FOUND|Cannot find module|SyntaxError/.test(d.said);
const firstSentence = (s: string): string => /^.*?[.](?=\s|$)/s.exec(s)?.[0] ?? s;

/** Everything a design's groundwork lacks, by name. Pure. */
export function lacks(d: Design, w: World): Finding[] {
  const out: Finding[] = [], g = d.groundwork, say = (rule: Rule, message: string): void => { out.push({ rule, message }); };

  // A design is code that runs.
  const proofs = [...Object.values(d.aspectTests), ...d.requirements.map((r) => r.proof)].filter(isRun) as { readonly run: readonly string[] }[];
  const absent = [...new Set(Object.values(d.plumbing).map((p) => p.file))].filter((f) => !w.files.has(f));
  if (Object.keys(d.plumbing).length === 0) say("no running code", "it names no part of the code it lives in: write its types with empty bodies first");
  for (const f of absent) say("no running code", `${f} is not in the repository: write its types with empty bodies first`);
  if (!proofs.some((p) => files(p.run).length > 0 && files(p.run).every((f) => w.files.has(f)))) say("no running code", "no proof in it is a command that can run today");

  // The finish line fails today.
  if (w.before === null) say("finish line", "nobody has looked back yet: run this command with --before");
  for (const c of g.done) {
    const then = w.before?.done.find((x) => line(x.command) === line(c));
    if (!w.before) continue;
    if (!then) say("finish line", `\`${line(c)}\` was never run before the design: run --before`);
    else if (then.exit === 0) say("finish line", `\`${line(c)}\` already passed before the design, so it cannot show that anything was done`);
    else if (neverRan(then)) say("finish line", `\`${line(c)}\` did not fail, it could not run: ${firstSentence(then.said).slice(0, 160)}`);
  }

  // Every layer the change reaches.
  const touched = new Set(g.touches.flatMap((t) => layersOf(t.place)));
  for (const [name, p] of Object.entries(d.plumbing)) if (!touched.has(p.layer)) say("layers", `${name} lives in ${p.layer}, which it does not say it touches`);
  const reached = new Map<Layer, Neighbour>();
  for (const n of w.neighbours) if (!touched.has(n.layer) && !reached.has(n.layer)) reached.set(n.layer, n);
  for (const [layer, n] of reached) say("layers", `it reaches ${layer}: ${n.file} and ${n.of} are joined by an import, and it does not say it touches ${layer}`);

  // What was decided before.
  if (w.before && w.before.words !== w.words) say("earlier decision", "its words changed since the earlier decisions were looked up: run --before again");
  const answers = new Map(g.decidedBefore.map((x) => [x.decision, x]));
  for (const x of w.before?.decisions ?? []) if (!answers.has(x.id)) say("earlier decision", `${x.id} is not answered: "${firstSentence(x.decision)}" Say whether it still holds.`);
  for (const x of answers.values()) {
    const known = w.decisions.get(x.decision), by = [...w.decisions].find(([, v]) => v.inForce && v.supersedes.includes(x.decision));
    if (!known && !by) say("earlier decision", `${x.decision} is not a decision`);
    else if (!x.holds && !by) say("earlier decision", `${x.decision} no longer holds here, and no decision in force replaces it: write the one that supersedes it`);
  }

  // Somebody used it as the person it is for.
  if (g.usedAs.length === 0) say("used as a person", "nobody has used it as the person it is for: write a use and play it with run-use.ts --write");
  const steps = g.usedAs.flatMap((u) => {
    const r = w.recordings.get(u.recording);
    if (!r) { say("used as a person", `${u.recording} is not a recording: play the use with run-use.ts --write`); return []; }
    if (r.recording.who !== u.who) say("used as a person", `${u.recording} was played as "${r.recording.who}", not as "${u.who}"`);
    if (r.steps && line(r.steps) !== line(r.recording.steps.map((s) => s.says))) say("used as a person", `${u.recording} is older than its use: play it again`);
    return r.recording.steps;
  });
  if (steps.length > 0) for (const layer of touched) {
    const here = steps.filter((s) => s.at.includes(layer)), hand = HANDS[layer];
    if (here.length === 0) say("used as a person", `no step of the run reaches ${layer}`);
    else if (hand && !here.some((s) => s.step === hand.step)) say("used as a person", `the run reaches ${layer}, and nobody ${hand.says}`);
  }
  return out;
}
