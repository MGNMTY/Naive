// Runs one specified activity (silent-activities.ts) alone, on a test business in a temporary folder, and says everything
// that is not as its case has it. silent-activities-acceptance-test.ts asks it of the function's own programs, and
// silent-activities-test.ts of right programs and wrong ones made up there.
//
// Real: the program and its tasks, the runner, the router with its gate and log, and the files. Stood in for: the model,
// which answers with no record and is noticed when asked, because code settles every write here; and a person's answer, which is
// put into the record's file and not given through the command a person types.

import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../core/effect/model.ts";
import { process as processOf, type Program } from "../../engine/program/program.ts";
import { programLayer, runProgram, type RunTrace } from "../../engine/program/run.ts";
import { CASES, LATER, TODAY, type Case, type Files, type Json, type Tried } from "./silent-activities-cases-for-tests.ts";
import type { Specified } from "./silent-activities.ts";

// The router is reached by path, as the engine's own tests reach it, so this unit does not import a later one.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));

/** The program with one activity and nothing else, so what is read is what this activity leaves and never a neighbour. */
const alone = (p: Program, activity: string): Program => {
  const { element, id: _id, ...def } = p, own = def.activities[activity];
  return processOf(element, { ...def, requires: {}, activities: own ? { [activity]: own } : def.activities });
};
/** The program an activity is in: its own process's, or its own when the process is one piece of work. */
const programFor = (all: readonly Program[], activity: string): Program | undefined => all.find((p) => p.id === activity || activity.startsWith(`${p.id}.`));

/** One run: what is put over the business before it, null for a file that is gone, and the day. */
type Step = { readonly put: Readonly<Record<string, Json | null>>; readonly today: string };
/** `files` are the records there at the end, live or held as a draft for a person. */
type Ran = { readonly files: Files; readonly asked: string; readonly traces: readonly RunTrace[]; readonly failed: readonly string[] };

const run = async (program: Program, steps: readonly Step[]): Promise<Ran> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-silent-")), clock = process.env["NAIVE_NOW"], traces: RunTrace[] = [], failed: string[] = [];
  const put = (rel: string, v: Json): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "test", name: "Test", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  let asked = "";
  const model = ModelFake((ask) => { asked += JSON.stringify(ask.messages); return { text: "[]", calls: [], usage: null, model: "stand-in" }; });
  const rt = ManagedRuntime.make(programLayer(program, dir, { model }, layerMemory));
  try {
    for (const s of steps) {
      process.env["NAIVE_NOW"] = `${s.today}T09:00:00Z`;
      for (const [f, v] of Object.entries(s.put)) if (v) put(f, v); else rmSync(join(dir, f), { force: true });
      const got = await rt.runPromise(Effect.result(runProgram(program, dir, {}).pipe(Effect.timeout("20 seconds"))));
      if (got._tag === "Success") traces.push(got.success); else failed.push(`the run failed with ${got.failure._tag}: ${got.failure.message}`);
    }
    const files: Record<string, Json> = {};
    for (const rel of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
      if (rel.startsWith("_drafts/") && rel.endsWith(".draft")) files[rel.slice("_drafts/".length, -".draft".length).replaceAll("__", "/")] = JSON.parse(readFileSync(join(dir, rel), "utf8")) as Json;
      else if (rel.endsWith(".json") && !rel.startsWith("_drafts/") && !(rel in files) && existsSync(join(dir, rel))) files[rel] = JSON.parse(readFileSync(join(dir, rel), "utf8")) as Json;
    }
    return { files, asked, traces, failed };
  } finally {
    await rt.dispose(); rmSync(dir, { recursive: true, force: true });
    if (clock === undefined) delete process.env["NAIVE_NOW"]; else process.env["NAIVE_NOW"] = clock;
  }
};

const isJson = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);
/** Every place two values differ. The order of an object's fields does not count. */
const differences = (got: unknown, want: unknown, at: string): readonly string[] => {
  if (Array.isArray(got) && Array.isArray(want) && got.length === want.length) return want.flatMap((w, i) => differences(got[i], w, `${at}[${i}]`));
  if (isJson(got) && isJson(want)) return [...new Set([...Object.keys(want), ...Object.keys(got)])].flatMap((k) => differences(got[k], want[k], `${at}.${k}`));
  return JSON.stringify(got) === JSON.stringify(want) ? [] : [`${at} is ${JSON.stringify(got) ?? "not there"}, not ${JSON.stringify(want) ?? "there"}`];
};

/** The runner itself raises a request for an input that is not there, whatever the activity does. */
const wantsOf = (file: string): string | null => /^operations\/requests\/wants-([a-z-]+)\.json$/.exec(file)?.[1] ?? null;
/** What is wrong with what a run left: every record the business and the activity should have, word for word, and no other. */
const wrongLeft = (s: Specified, ran: Ran, there: Files): readonly string[] => [
  ...Object.entries(there).flatMap(([f, want]) => {
    const got = ran.files[f];
    if (!got) return [`${f} was not written`];
    // The door adds where a record came from. Nothing else is added.
    return differences(got, want["provenance"] === undefined ? { ...want, ...(got["provenance"] === undefined ? {} : { provenance: got["provenance"] }) } : want, f);
  }),
  ...Object.keys(ran.files).filter((f) => f !== "venture.json" && !f.startsWith(".naive/") && !(f in there) && !s.inputs.some((i) => i.record.id === wantsOf(f))).map((f) => `${f} was written, and nothing calls for it`),
  ...ran.failed,
  ...(ran.asked ? ["a model was asked, and code settles every field"] : []),
];
/** Whether somebody was asked for a record type: by the runner's request, or by what the run says it waits for. */
const asksFor = (ran: Ran, type: string): boolean => Object.keys(ran.files).some((f) => wantsOf(f) === type) || ran.traces.some((t) => JSON.stringify([t.waitsFor ?? [], t.wants ?? []]).includes(type));

const over = (business: Files, put: Tried["put"]): Files => Object.fromEntries(Object.entries({ ...business, ...put }).flatMap(([f, v]) => v ? [[f, v] as const] : []));
/** The record as it stands once a person has answered it. */
const answered = (v: Json): Json => "wants" in v ? { ...v, status: "approved" } : { ...v, status: "decided", answer: (v["options"] as readonly string[])[0] };

/** Every way one set of programs does an activity otherwise than its case has it, in words. Empty when it is built as specified. With `until` it stops at the first run that shows such a problem. */
export const problemsOf = async (all: readonly Program[], s: Specified, until?: RegExp): Promise<readonly string[]> => {
  const c: Case = CASES[s.activity]!;
  const whole = programFor(all, s.activity);
  if (!whole) return [`no program holds ${s.activity}`];
  const program = alone(whole, s.activity), first: Step = { put: c.business, today: TODAY }, stood = { ...c.business, ...c.leaves };
  const check = async (when: string, steps: readonly Step[], there: Files, asks?: string | undefined): Promise<readonly string[]> => {
    const ran = await run(program, steps);
    return [...wrongLeft(s, ran, there), ...(asks && !asksFor(ran, asks) ? [`nobody is asked for ${asks}`] : [])].map((p) => `${when}: ${p}`);
  };
  const right = await check("with every input in order", [first], stood);
  // An activity nobody has written fails every run in the same way, so its first run says enough.
  if (Object.values(program.activities).every((a) => !Object.keys(a.tasks).length)) return right;
  const said = Object.fromEntries(Object.entries(c.leaves).map(([f, v]) => [f, answered(v)]));
  type Check = readonly [when: string, steps: readonly Step[], there: Files, asks?: string | undefined];
  const checks: readonly Check[] = [
    ["run again the next day with nothing changed", [first, { put: {}, today: LATER }], stood],
    ...(c.second ? [["with a second one beside the first", [{ put: { ...c.business, ...c.second.put }, today: TODAY }], { ...stood, ...c.second.put, ...c.second.leaves }] satisfies Check] : []),
    ...c.tried.flatMap((t): readonly Check[] => {
      const when = `${t.input}: ${t.when}`, before = { ...c.business, ...t.startsWith }, now = over(before, t.put);
      if (t.state === "missing" || t.state === "poor") return [[when, [{ put: now, today: TODAY }], { ...now, ...t.leaves }, t.asks]];
      if (t.startsWith) return [
        [`before ${when}`, [{ put: before, today: TODAY }], before],
        [when, [{ put: before, today: TODAY }, { put: t.put, today: TODAY }], { ...now, ...t.leaves }],
      ];
      return [
        [`after a first run, ${when}`, [first, { put: t.put, today: LATER }], { ...now, ...c.leaves, ...t.leaves }],
        // A record a person has answered is theirs. It stands word for word, and nothing new is drawn up beside it, except
        // what the first run had no name for: a day that moved is a request of its own (EE-600).
        [`after a person answered, ${when}`, [first, { put: { ...said, ...t.put }, today: LATER }], { ...now, ...Object.fromEntries(Object.entries(t.leaves).filter(([f]) => !(f in c.leaves))), ...said }],
      ];
    }),
  ];
  const out = [...right];
  for (const one of checks) {
    if (until && out.some((p) => until.test(p))) break;
    out.push(...await check(...one));
  }
  return out;
};

let failed = 0;
/** Prints one line, and remembers whether any failed. */
export const expect = (name: string, wrong: readonly string[]): void => {
  console.log(`${wrong.length ? "FAIL" : "pass"}  ${name}${wrong.length ? `: ${wrong.slice(0, 3).join("; ")}${wrong.length > 3 ? `; and ${wrong.length - 3} more` : ""}` : ""}`);
  if (wrong.length) failed++;
};
export const finish = (): never => process.exit(failed ? 1 : 0);
