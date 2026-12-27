// naive process: a person starts a process, reads what it asks them and answers, in plain words.
//
//   naive process                          every question that waits on a person
//   naive process <id> [--for <record>]    start the process, or carry it on, and see what it asks
//   naive process yes <question> --by <you> [--set <field>=<value>]...
//   naive process no <question> --by <you> [--why "<your words>"] [--until <day>]
//   naive process retry|end <question> --by <you>
//   naive process rerun <run> [--from <step>] --by <you>   run a finished run again from one of its steps
//
// A process is named by its id, such as 6.2.2. One that runs once for each record of a type is started for every record
// that is due, or for the one `--for` names by its name or id. A question is named by the code printed beside it. The code
// changes when what it asks changes, so nobody answers a question they have not read. At a terminal the questions are put
// one at a time instead, unless an agent is acting.
//
// Only a person answers. Who they are is settled the way a decision settles it (personMeant in ../../engine/decisions.ts):
// `--by` or MENTURA_PERSON names them, by a first name where only one person has it, a business that lists its people takes nobody else, and an acting agent is refused.
//
// Exit 0: nothing was refused, and what ran is done. 1: a run ended or stopped short. 2: refused. 5: a question waits,
// or another process holds the run. --json prints the questions and the traces with every id. --fixtures <file> answers
// in place of the model from saved answers, for a rehearsal.

import { createInterface } from "node:readline/promises";
import { Console, Effect } from "effect";
import { eachWait } from "../../core/effect/durable.ts";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import { readJson } from "../../core/effect/fs.ts";
import { err, out } from "../../core/effect/print.ts";
import { runMain } from "../../core/effect/run.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { actingAgent } from "../../core/provenance.ts";
import { dueAmong } from "../../engine/due.ts";
import { answersGiven, type GivenAnswer } from "../../engine/program/answers.ts";
import { firstLines } from "../../engine/program/first.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { activitiesOf } from "../../engine/program/intake.ts";
import { meaningOf } from "../../engine/program/lacks.ts";
import { typesOf, unwritten, type Program } from "../../engine/program/program.ts";
import { answerTo, fillOf, linesOf, missing, openQuestions, type Change, type OpenQuestion } from "../../engine/program/questions.ts";
import { routeOf, typeAt } from "../../engine/program/records.ts";
import { onlyIdOf } from "../../engine/program/records.ts";
import { programKey, versionOf, type RunTrace, type Said } from "../../engine/program/run.ts";
import { codeOf, INCOMPLETE, startRun, UNDER_WAY, type SavedAnswers, type Started } from "../../engine/program/start.ts";
import { isLive } from "../../engine/program/subject.ts";
import { programFacts } from "../../engine/agents/function-spec.ts";
import { allPrograms } from "../../functions/programs.ts";
import { now } from "../../platform/clock.ts";
import { readSchema } from "../../records/index.ts";
import { Request } from "../../records/types/request.record.ts";
import { resolve as resolveRoute } from "../../records/routes/routes.ts";
import "../../router/router.ts";

const USAGE = `usage: naive process                              every question that waits on you
       naive process <id> [--for <record>]        start a process, such as 6.2.2, or see where it stands
       naive process yes <question> --by <you> [--set <field>=<value>]...
       naive process no <question> --by <you> [--why "<your words>"] [--until <day>]
       naive process retry|end <question> --by <you>
       naive process rerun <run> [--from <step>] --by <you>   run a finished run again from one of its steps, or see its steps
       naive process now                          only what cannot wait, such as a system that is down
       naive process answers [<id>]               what you answered before and may change
       naive process change <answer>              be asked one of those again; the old answer stands until you give a new one
       with any of them: [--venture <dir>] [--json] [--fixtures <saved answers.json>]`;

/** Puts one line to the person at the terminal, and answers what they typed, or null once they close it. */
export type Prompt = (_line: string) => Effect.Effect<string | null>;
/** What one call was given: where, by whom, with which saved answers, and the terminal when a person sits at it. */
type Call = { readonly dir: string; readonly by: string | undefined; readonly saved: SavedAnswers | undefined; readonly json: boolean; readonly prompt: Prompt | null };

const ANSWERS = ["yes", "no", "retry", "end"] as const;
type Answer = (typeof ANSWERS)[number];
const isAnswer = (s: string | undefined): s is Answer => ANSWERS.some((a) => a === s);

/** What a person calls a record: its name, title or first naming words, or null when it has none. Pure. */
const nameOf = (value: Readonly<Record<string, unknown>>): string | null => {
  const said = ["name", "title", "statement", "question", "summary"].map((k) => value[k]).find((v): v is string => typeof v === "string" && v.trim() !== "")?.trim();
  return said === undefined ? null : said.length > 90 ? `${said.slice(0, 89).trimEnd()}…` : said;
};
const wordsOf = (type: string): string => type.replaceAll("-", " ");
const named = (type: string, id: string, value: Readonly<Record<string, unknown>> | undefined): string => {
  const name = value ? nameOf(value) : null;
  return `${wordsOf(type)} ${name === null ? id : `"${name}"`}`;
};
const dayOf = (iso: string): string => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const indent = (text: string, by = "  "): string => text.split("\n").map((l) => (l ? by + l : l)).join("\n");
const programOf = (id: string): Program | undefined => allPrograms.find((p) => p.id === id);
/** Text about a run with each activity named by its title in place of its id. Pure. */
const inWords = (p: Program, text: string): string => text.replace(/\b\d+(?:\.\d+){2}\.N?\d+(?:\.N\d+)?\b(?::\s*)?/g, (at) => {
  const title = p.activities[at.replace(/:\s*$/, "").split(".").slice(0, 4).join(".")]?.title;
  return title === undefined ? at : `"${title}"${/:\s*$/.test(at) ? ": " : ""}`;
});

/** The records the process runs once for that have not ended, by id. */
const subjectsOf = Effect.fnUntraced(function* (dir: string, place: string) {
  return new Map((yield* (yield* Keeper)(dir).read(place)).filter((r) => isLive({ id: typeAt(place) }, r)).map((r) => [r.id, r.value]));
});

/** Each number or text a person may change inside a held value, by its path. A cell's own value is what they change, not how it was reached. */
const inside = (at: string, held: unknown): readonly { readonly at: string; readonly now: unknown }[] =>
  typeof held !== "object" || held === null || Array.isArray(held) ? []
    : "value" in held ? [{ at: `${at}.value`, now: held.value }]
      : Object.entries(held).flatMap(([k, v]) => inside(`${at}.${k}`, v));
/** What to type for one part of a list whose parts have ids, or the field itself. */
const partOf = (held: unknown, field: string): string => { const first = Array.isArray(held) && held.some((x: unknown) => typeof x === "object") ? linesOf(held)[0] : undefined; return first === undefined ? field : `${field}.${first}.<part>`; };
/** A field a yes may fill in, with what it holds now and what it may hold. */
const fieldLine = (q: Extract<OpenQuestion["asks"], { kind: "confirm" }>, field: string): string => {
  const held = q.record.value[field], needed = missing(q).includes(field);
  const prop = q.schema === null ? undefined : (readSchema(q.schema) as { properties?: Record<string, { enum?: readonly unknown[] }> }).properties?.[field];
  const parts = Array.isArray(held) && held.some((x: unknown) => typeof x === "object") ? linesOf(held) : null;
  const cells = inside(field, held);
  if (cells.length) return `${cells.map((c) => `${c.at}: now ${String(c.now)}`).join("\n    ")}`;
  return [`${field}${needed ? " (needed)" : ""}${parts ? `, ${parts.length} now (${parts.join(", ")})` : ""}`,
    ...(prop?.enum ? [`one of ${prop.enum.filter((x) => x !== null).join(", ")}`] : []),
    ...(parts ? [`change a part of one with ${field}.${parts[0]}.<part>=<value>${q.partsStay ? "" : `, or take one out with ${field}.${parts[0]}=`}`] : held === undefined || held === null ? [] : typeof held === "object" && !Array.isArray(held) ? [`change a part with ${field}.<part>=<value>, where the parts are ${Object.keys(held).join(", ")}`] : [`now ${typeof held === "string" ? held : JSON.stringify(held)}`]),
  ].join(": ");
};

/** A question as a person reads it: which process, about what, in full, and what may be filled in. */
const questionText = (q: OpenQuestion, subject: Readonly<Record<string, unknown>> | undefined, how: boolean): string => {
  const p = q.program, a = q.asks, about = p.subject && q.subject !== null ? named(typeAt(p.subject.place), q.subject, subject) : null;
  const head = `Question ${q.code}. ${p.title} (${p.process})${about ? `, for ${about}` : ""}. Asked on ${dayOf(q.since)}.`;
  const line = (words: string): string => `  naive process ${words.replace("<question>", q.code)} --by <you>`;
  if (a.kind === "retry") {
    const program = programOf(p.process);
    return [head, "", indent(`It tried ${a.tries} times and could not finish "${p.activities.find((x) => x.id === q.activity)?.title ?? q.activity}"${a.why ? `:\n${program ? inWords(program, a.why) : a.why}` : "."}`), "",
      indent(q.freed ? `${q.freed} was written since, so it goes on by itself: naive process ${p.process}${q.subject === null ? "" : ` --for ${q.subject}`}` : "Should it try again? You may also write the missing record yourself, and it then goes on."),
      ...(how ? ["", line("retry <question>"), line("end <question>")] : [])].join("\n");
  }
  // Nobody here can put this right, so they are told and nothing is asked of them (WS-4).
  if (q.lacks?.told) return [`${p.title} (${p.process})${about ? `, for ${about}` : ""}, since ${dayOf(q.since)}.`, "", indent(a.text), "", indent(`Waiting for it: ${q.lacks.waits.join("; ")}.`)].join("\n");
  if (q.lacks) {
    const put = q.lacks.later === null ? [] : [`You said not yet on ${dayOf(q.lacks.later)}, so this is not put to you again. It stays open here.`, ""];
    return [head, "", ...put.map((l) => indent(l)), indent(a.text), "", indent(`Waiting for it: ${q.lacks.waits.join("; ")}.`),
      ...(a.record.back ? ["", indent(`The last answer was not taken: ${a.record.back}.`)] : []),
      ...(a.fill.length ? ["", "  What it needs:", ...a.fill.map((k) => { const held = a.record.value[k], means = meaningOf(a.schema, k); return `    ${k}${held !== undefined ? "" : a.mayFill?.includes(k) && !q.lacks?.tool ? " (the waiting work checks it)" : " (needed)"}${means === null ? "" : `: ${means}`}${held === undefined ? "" : ` (${q.lacks?.there ? "now" : "you gave"}: ${typeof held === "string" ? held : JSON.stringify(held)})`}`; })] : []),
      ...(how ? ["", `${line("yes <question>")}${[...missing(a), ...(q.lacks.tool ? [] : (a.mayFill ?? []).filter((k) => q.lacks?.there || a.record.value[k] === undefined))].map((k) => ` --set ${k}="..."`).join("")}`, `${line("no <question>")}   ${q.lacks.tool ? "to leave it for later" : "if you do not have it yet"}`] : [])].join("\n");
  }
  return [head, "", indent(a.text), "", indent(`${named(a.type, a.record.id, a.record.value).replace(/^./, (c) => c.toUpperCase())}`),
    ...(a.record.shows ? [indent(a.record.shows, "    ")] : []),
    ...(a.along?.length ? ["", indent(`With a yes these go live too, and a no takes them back: ${a.along.join(", ")}`)] : []),
    ...(a.record.before ? ["", indent(sentence(a.record.before))] : []),
    ...(a.record.back ? ["", indent(`The last answer was not taken: ${a.record.back}`)] : []),
    ...(a.record.given ? ["", indent(`${a.record.given}.${how && a.record.gave?.length ? ` To take it back, answer with --set ${a.record.gave[0]}= and nothing after the =.` : ""}`)] : []),
    ...(a.fill.length ? ["", "  With a yes you may fill in:", ...a.fill.map((f) => `    ${fieldLine(a, f)}`)] : []),
    ...(how ? ["", `${line("yes <question>")}${(missing(a).length ? missing(a) : a.fill.filter((f) => !a.mayFill?.includes(f)).slice(0, 1)).map((f) => inside(f, a.record.value[f])[0]?.at ?? partOf(a.record.value[f], f)).map((f) => ` --set ${f}="..."`).join("")}`, `${line("no <question>")}${a.why ? ' --why "..."' : '   with --why "..." to keep your reason, and --until 2026-12-31 to be asked again that day'}`] : [])].join("\n");
};

const schemaOf = (at: string): string | null => resolveRoute(onlyIdOf(at) === null ? `${at}/x` : at).r?.schema?.split("/").at(-1) ?? null;
/** What a record of a type has to hold, each field with what it means, or nothing when its schema cannot be found. */
const holds = (at: string): readonly string[] => {
  const file = schemaOf(at);
  if (file === null) return [];
  const s = readSchema(file) as { readonly required?: readonly string[]; readonly properties?: Readonly<Record<string, { readonly description?: string; readonly type?: string }>> };
  // The door fills in which business a record belongs to (router/router.ts), so nobody is asked to type it.
  return (s.required ?? []).filter((f) => f !== "venture").map((f) => `    ${f}: ${s.properties?.[f]?.description ?? (s.properties?.[f]?.type === "array" ? "a list, which may be empty" : "text")}`);
};

/** What people said no to that holds a step back, each with when they are asked again. Pure. */
const noesText = (p: Program, t: RunTrace): readonly string[] => (t.saidNo ?? []).map((no) => `  ${sentence(inWords(p, no))}`);
/**
 * A run that stopped before its last activity: what is done, each reason it cannot go on, once, with every activity it
 * holds back and how to write a record it lacks, and how many parts are not written. An activity that waits only for
 * another activity is left out beside one that waits for a record, because it starts by itself once that one is met. Pure.
 */
const stoppedText = (p: Program, t: RunTrace, what: string): string => {
  const done = Object.keys(p.activities).flatMap((id) => { const l = t.lines.findLast((x) => x.activity === id && x.state === "met"); return l ? [`  Done: "${p.activities[id]!.title}": ${l.note.replace(/^exit check passes: /, "")}.`] : []; });
  // What they said no to is told in their own words, which may hold a semicolon, so it is taken out before the rest is split.
  const noes = t.saidNo ?? [], all = noes.reduce((text, no) => text.replace(no, ""), t.why).split("; ").filter((w) => w !== ""), why = all.filter((w) => !w.endsWith(` waits on ${unwritten.says}`)), none = all.length - why.length;
  // Each part that waits, with what it still lacks, and which of the records it reads that names. A part that only waits for another one names none.
  const waits = Object.entries(p.activities).flatMap(([id, a]) => {
    const says = why.find((w) => w.startsWith(`${id} waits on `))?.slice(`${id} waits on `.length);
    return says === undefined ? [] : [{ title: a.title, says, lacks: a.entry.reads.filter((at) => says.includes(at)), alone: !a.entry.needs?.length }];
  });
  const first = waits.filter((w) => w.lacks.length || w.alone);
  return [
    done.length ? `${what} did what it can do for now.` : `Stopped: ${what} cannot go further yet.`, ...done,
    ...noesText(p, t),
    ...(noes.length && t.run ? [`  To be asked now: naive process rerun ${t.run} --from <step> --by <you>. Without --from it lists the steps.`] : []),
    ...(first.length ? [...new Set(first.map((w) => w.says))].flatMap((says) => {
      const held = first.filter((w) => w.says === says);
      return [
        `  It needs this first: ${inWords(p, says)}.`,
        `  Held back: ${held.map((w) => w.title).join("; ")}${waits.length > first.length ? `, and ${waits.length - first.length} more that follow${waits.length - first.length === 1 ? "s" : ""}` : ""}.`,
        ...[...new Set(held.flatMap((w) => w.lacks))].flatMap((at) => [`  To write ${at}: naive ${at}${onlyIdOf(at) === null ? "/<id>" : ""} write --input <file.json> --as person --by "<your name>". The file holds:`, ...holds(at)]),
      ];
    }) : why.map((w) => `  ${done.length ? "Next: " : ""}${inWords(p, w)}`)),
    ...(none ? [`  ${none === 1 ? "One later part of this process is" : `${none} later parts of this process are`} not in Naive yet, so nothing is asked of you there.`] : []),
  ].join("\n");
};

/** What a run came to, in words, or null when all it did was ask. */
const outcomeText = (p: Program, s: Started, about: string): string | null => {
  const what = `${p.title} (${p.id})${about}`;
  if (s.kind === "under-way") return `${what} is being run by another process just now, so nothing was started.`;
  const t = s.trace;
  if (t.waitsOn && t.version !== versionOf(p)) return `Naive has changed ${what} since it asked this, so your answer was not taken and the run cannot go on. End it, then start the process again.`;
  if (t.waitsOn) return t.saidNo?.length ? noesText(p, t).join("\n").trimStart() : null;
  if (t.subjectEnded) return `Closed: ${what}. The record it was for has ended, so nobody is asked any more.`;
  if (t.outcome === "ended") return `Ended: ${what}. Start it again with naive process ${p.id}${t.run ? `, or from one of its steps with naive process rerun ${t.run}` : ""}.`;
  if (!Object.keys(p.activities).length) return `${what} did nothing, because its steps are not written yet.`;
  if (t.outcome === "waiting") return stoppedText(p, t, what);
  return [`Done: ${what}.`, ...(t.lowered?.length ? ["  It leaves this open:", ...t.lowered.map((l) => `  - ${inWords(p, l)}`)] : [])].join("\n");
};

/** How many records a finished run names before it says how many more there are. */
const NAMED = 12;
/** The records a run wrote, by name, in the order it first wrote them, or null when it wrote none or has not finished. */
const madeText = Effect.fnUntraced(function* (dir: string, p: Program, s: Started) {
  if (s.kind === "under-way" || s.trace.outcome !== "done" || s.trace.run === undefined) return null;
  const keeper = (yield* Keeper)(dir), made = new Map((yield* keeper.wrote([...typesOf(p), Request.route ?? "operations/requests"], s.trace.run)).map((w) => [routeOf(w.place, w.id), w]));
  if (!made.size) return null;
  const lines: string[] = [];
  for (const [route, { place, id }] of [...made].slice(0, NAMED)) {
    const type = typeAt(place), kept = (yield* keeper.read(place)).find((r) => r.id === id);
    lines.push(`  - ${kept ? named(type, id, kept.value) : `${named(type, id, undefined)}, which waits as a draft for a person`} (${route})`);
  }
  if (made.size > NAMED) lines.push(`  - and ${made.size - NAMED} more`);
  return ["  It wrote:", ...lines].join("\n");
});

/** The questions of one process, or of every one, as text, each with the commands that answer it. */
const show = Effect.fnUntraced(function* (c: Call, questions: readonly OpenQuestion[], how: boolean) {
  for (const q of questions) {
    const place = q.program.subject?.place, subject = place && q.subject !== null ? (yield* subjectsOf(c.dir, place)).get(q.subject) : undefined;
    yield* out(`\n${questionText(q, subject, how)}`);
  }
});

/** Who answers, once they are known to be a person here, or why they may not. */
const personOf = Effect.fnUntraced(function* (dir: string, by: string | undefined): Effect.fn.Return<{ readonly by: string } | { readonly why: string }, NaiveError, VentureServices> {
  const agent = actingAgent(by?.trim());
  if (!by?.trim()) return { why: agent ? `only a person answers a process, and an agent (${agent}) is acting` : "say who is answering: --by <your name>" };
  const who = yield* (yield* Keeper)(dir).meant(by.trim());
  return "by" in who ? who : { why: `only a person answers a process: ${who.why}` };
});

/** What of a refused answer still stands and what has to be typed again, by its fields, or nothing when it put nothing in. Pure. */
const keptOf = (q: OpenQuestion, said: Said | "retry" | "end", next: readonly OpenQuestion[]): string => {
  const put = Object.entries(typeof said === "object" ? said.fill ?? {} : {}).filter(([, v]) => v !== null);
  const now = next.map((n) => n.asks).find((a) => a.kind === "confirm" && q.asks.kind === "confirm" && a.record.id === q.asks.record.id);
  const lost = put.filter(([k, v]) => now?.kind !== "confirm" || !now.record.gave?.includes(k) || JSON.stringify(now.record.value[k]) !== JSON.stringify(v)).map(([k]) => k);
  const kept = put.filter(([k]) => !lost.includes(k)).map(([k]) => k), is = (ks: readonly string[]): string => `${ks.join(" and ")} ${ks.length === 1 ? "is" : "are"}`;
  return `${kept.length ? `What you gave for ${is(kept)} kept. ` : ""}${lost.length ? `What you gave for ${is(lost)} not kept as you typed it, so look at it below and put it in again. ` : ""}`;
};

/** Hands one answer over, says what came of it, and answers the run. */
const give = Effect.fnUntraced(function* (c: Call, q: OpenQuestion, said: Said | "retry" | "end", by: string) {
  const p = programOf(q.program.process);
  if (!p) return yield* new CannotRun({ message: `${q.program.process} is no process of this version of Naive` });
  const taken = `${said === "retry" ? "It tried again" : said === "end" ? "It is ended" : `Your ${said.answer === "confirm" ? "yes" : "no"} is recorded`}, ${by}.`;
  // The process may stop on a later step, once the answer is already kept: a person hears both.
  const ran = yield* startRun(p, c.dir, { subject: q.subject ?? "", answer: answerTo(q, said, by), saved: c.saved }).pipe(Effect.tapError(() =>
    openQuestions(c.dir, { process: p.id }).pipe(Effect.flatMap((left) => c.json || left.some((n) => n.code === q.code) ? Effect.void : out(taken)), Effect.ignore)));
  if (c.json) return ran;
  const next = yield* openQuestions(c.dir, { process: p.id, subject: q.subject ?? undefined }), told = outcomeText(p, ran, "");
  const again = next.flatMap((n) => n.asks.kind === "confirm" && q.asks.kind === "confirm" && n.task === q.task && n.wait !== q.wait && n.asks.record.id === q.asks.record.id ? n.asks.record.back ?? [] : [])[0];
  const refused = ran.kind === "under-way" || ran.trace.waitsOn === q.wait || (ran.trace.alsoWaitsOn ?? []).includes(q.wait) || again !== undefined;
  // The records may have changed while it waited: then nothing was written, and the person hears that and not that it is recorded.
  const about = q.asks.kind === "confirm" ? q.asks.record.id : null, late = about !== null && ran.kind === "ran" && ran.trace.lines.some((l) => l.task === q.task && l.note.startsWith(`${about} no longer waits for this answer`));
  if (late) yield* out(`Your answer was not used, ${by}, because the records it rests on changed after you were asked.${next.length ? " Here is the question again, as they stand now." : ""}`);
  else if (!refused && said !== "end") yield* out(taken);
  if (again !== undefined) yield* out(`Your ${typeof said === "object" && said.answer !== "confirm" ? "no" : "yes"} was not taken: ${again}. ${keptOf(q, said, next)}You are asked again.`);
  if (told) yield* out(told);
  const made = yield* madeText(c.dir, p, ran);
  if (made) yield* out(made);
  return ran;
});

/** What a person typed after yes or no, as an answer to the question, or why it cannot be. `until` is the day they want to be asked again. Pure. */
const saidOf = (q: OpenQuestion, answer: Answer, changes: readonly Change[], why: string | undefined, until?: string): { readonly said: Said | "retry" | "end" } | { readonly why: string } => {
  const a = q.asks;
  if (until !== undefined && answer !== "no") return { why: "--until goes with a no: it is the day to ask you again" };
  if (answer === "end") return changes.length || why !== undefined ? { why: "end takes no --set and no --why" } : { said: "end" };
  if (a.kind === "retry") return answer === "retry" ? { said: "retry" } : { why: `this one is answered retry or end, not ${answer}` };
  if (answer === "retry") return { why: "this one is answered yes or no, not retry" };
  if (answer === "no") {
    if (changes.length) return { why: "a no fills nothing in, so leave out --set, or say yes" };
    if (a.whyNeeded && !why?.trim()) return { why: 'say why, because it is written again from what you say: --why "<your words>"' };
    if (a.why && why === undefined) return { why: 'say why, because what happens next is worked out from it: --why "<your words>". If you mean no and have no reason, pass --why ""' };
    return { said: { answer: "reject", ...(why ? { why } : {}), ...(until === undefined ? {} : { until }) } };
  }
  if (why !== undefined) return { why: "a yes takes no --why. To change something, use --set, or say no and why" };
  const got = fillOf(a, changes);
  return "why" in got ? got : { said: { answer: "confirm", ...(changes.length ? { fill: got.fill } : {}) } };
};

/** Asks the person at the terminal one question until it has an answer, or they leave it for later. Null for later, and "stop" once they close the terminal. */
const putTo = Effect.fnUntraced(function* (c: Call, q: OpenQuestion, prompt: Prompt): Effect.fn.Return<Said | "retry" | "end" | "stop" | null> {
  const words = q.asks.kind === "retry" ? "retry, end" : "yes, no, end";
  while (true) {
    const typed = yield* prompt(`\nYour answer (${words}, or Enter to leave it for later): `);
    if (typed === null) return "stop";
    const answer = ({ y: "yes", n: "no" } as Readonly<Record<string, string>>)[typed.trim().toLowerCase()] ?? typed.trim().toLowerCase();
    if (!answer) return null;
    if (!isAnswer(answer)) { yield* out(`Type one of: ${words}.`); continue; }
    const changes: Change[] = [];
    let why: string | undefined;
    if (answer === "no" && q.asks.kind === "confirm" && q.asks.why) { const w = yield* prompt(q.asks.whyNeeded ? "Why? " : "Why? (Enter for no reason) "); if (w === null) return "stop"; why = w.trim(); }
    if (answer === "yes" && q.asks.kind === "confirm") {
      for (const f of missing(q.asks)) {
        while (true) {
          const v = yield* prompt(`${f}: `);
          if (v === null) return "stop";
          const got = v.trim() ? fillOf(q.asks, [[f, v.trim()]]) : null;
          if (got && "why" in got) { yield* out(sentence(`not taken: ${got.why}`)); continue; }
          if (got) changes.push([f, v.trim()]);
          break;
        }
      }
      while (q.asks.fill.length) {
        const v = yield* prompt("Anything to change? (<field>=<value>, or Enter for no) ");
        if (v === null) return "stop";
        if (!v.trim()) break;
        const change = changeOf(v.trim());
        if (!change) { yield* out("Type it as <field>=<value>."); continue; }
        const got = fillOf(q.asks, [...changes, change]);
        if ("why" in got) { yield* out(`Not taken: ${got.why}.`); continue; }
        changes.push(change);
      }
    }
    const got = saidOf(q, answer, changes, why);
    if ("said" in got) return got.said;
    yield* out(`Not taken: ${got.why}.`);
  }
});
/** `<field>=<value>` as a change, or null. Pure. */
const changeOf = (text: string): Change | null => { const at = text.indexOf("="); return at > 0 ? [text.slice(0, at).trim(), text.slice(at + 1).trim()] : null; };

/** Puts each question to the person at the terminal, with whatever their answers lead to, until none is left that they have not put off. The last run's exit code, or null when they answered none. */
const putAll = Effect.fnUntraced(function* (c: Call, only: Parameters<typeof openQuestions>[1], prompt: Prompt): Effect.fn.Return<number | null, NaiveError, VentureServices> {
  const later = new Set<string>();
  let by = c.by, code: number | null = null;
  while (true) {
    const q = (yield* openQuestions(c.dir, only)).find((x) => !later.has(x.code) && !x.freed && !x.lacks?.later && !x.lacks?.told);
    if (!q) return code;
    yield* show(c, [q], false);
    const said = yield* putTo(c, q, prompt);
    if (said === "stop") return code;
    if (said === null) { later.add(q.code); continue; }
    let who = yield* personOf(c.dir, by);
    while ("why" in who) {
      if (by !== undefined) yield* out(sentence(who.why));
      const name = yield* prompt("Your name: ");
      if (!name?.trim()) return code;
      by = name; who = yield* personOf(c.dir, by);
    }
    // One answer that cannot be taken leaves the question where it was, and the person at it.
    const ran = yield* give(c, q, said, who.by).pipe(Effect.catchTag("CannotRun", (e) => Effect.as(out(sentence(e.message)), null)));
    if (ran === null) later.add(q.code); else code = codeOf(ran);
  }
});

/** Says what a person has to see first at a process (`ProgramDef.first`), unless every question shown with it opens with that already. */
const sayFirst = Effect.fnUntraced(function* (c: Call, p: Program, shown: readonly OpenQuestion[]) {
  const lines = yield* firstLines(c.dir, p), says = (q: OpenQuestion): boolean => q.asks.kind === "confirm" && `${q.asks.text}\n${q.asks.record.shows ?? ""}`.includes(lines[0]!);
  if (lines.length && !(shown.length && shown.every(says))) yield* out(["Before anything else:", ...lines.map((l) => `  ${l}`)].join("\n"));
  return lines.length > 0;
});

/** What a person has to see first at any process, whether or not that process waits on them, and whether there was any. */
const sayNow = Effect.fnUntraced(function* (c: Call, questions: readonly OpenQuestion[]) {
  let any = false;
  for (const p of allPrograms) if (p.first && (yield* sayFirst(c, p, questions.filter((q) => q.program.process === p.id)))) any = true;
  return any;
});

/** Every question that waits on a person. */
const list = Effect.fnUntraced(function* (c: Call): Effect.fn.Return<number, NaiveError, VentureServices> {
  // A question is kept as it was asked. One whose records changed since is worked out again first, so nobody answers old news.
  // A run that cannot go on now keeps its question, and says why when it is started by name.
  const { runs } = (yield* Keeper)(c.dir);
  for (const r of yield* runs.list()) {
    const cut = r.name.indexOf("#"), p = cut >= 0 && (yield* Effect.filter(r.waits ? eachWait(r.waits) : [], runs.news)).length ? programOf(r.name.slice(0, cut)) : undefined;
    if (p) yield* startRun(p, c.dir, { subject: r.name.slice(cut + 1), saved: c.saved }).pipe(Effect.catchTag("CannotRun", () => Effect.void));
  }
  const questions = yield* openQuestions(c.dir);
  if (c.json) { yield* out(JSON.stringify({ questions }, null, 2)); return 0; }
  yield* sayNow(c, questions);
  if (!questions.length) { yield* out("No process asks you anything now. Start one with naive process <id>, such as naive process 6.2.2. naive due lists what is due."); return 0; }
  const asked = questions.filter((q) => !q.lacks?.told).length;
  if (asked) yield* out(`${asked === 1 ? "1 question waits" : `${asked} questions wait`} on you.`);
  if (c.prompt) yield* putAll(c, {}, c.prompt); else yield* show(c, questions, true);
  return 0;
});

/** The record a person named, by its id or its name, among those a process runs for. Pure. */
const findRecord = (records: ReadonlyMap<string, Readonly<Record<string, unknown>>>, said: string): readonly string[] => {
  const want = said.trim().toLowerCase(), is = (test: (_name: string) => boolean): readonly string[] => [...records].filter(([id, v]) => test(id.toLowerCase()) || test((nameOf(v) ?? "").toLowerCase())).map(([id]) => id);
  const same = is((n) => n === want);
  return records.has(said) ? [said] : same.length ? same : want ? is((n) => n.includes(want)) : [];
};

/** Starts a process, or carries it on, for the record named or for each one that is due, and shows what it asks. */
const start = Effect.fnUntraced(function* (c: Call, id: string, about: string | undefined): Effect.fn.Return<number, NaiveError, VentureServices> {
  const process = id.slice(id.indexOf("/") + 1), p = programOf(process), fact = programFacts().programs.find((x) => x.process === process);
  if (!p || !fact) return yield* new CannotRun({ message: `there is no process ${id}. A process has an id of three numbers, such as 6.2.2 or 4.1.8, and naive due lists them` });
  const place = fact.subject?.place, type = place ? wordsOf(typeAt(place)) : "";
  if (about !== undefined && !place) return yield* new CannotRun({ message: `${process} runs once for the whole business, so leave out --for` });
  const runs: { readonly subject: string | null; readonly started: Started }[] = [], quiet = c.json ? null : out;
  const run = Effect.fnUntraced(function* (subject: string | null, name: string) {
    // What a person has to see first is said when the run stops with an error too, and once when its question opens with it.
    const started = yield* startRun(p, c.dir, { subject: subject ?? "", saved: c.saved }).pipe(Effect.tapError(() => c.json ? Effect.void : Effect.asVoid(sayFirst(c, p, []))));
    runs.push({ subject, started });
    if (quiet) yield* sayFirst(c, p, yield* openQuestions(c.dir, { process, subject: subject ?? undefined }));
    const told = outcomeText(p, started, name);
    // The intake of a process with nothing new to take in has nothing to say. What it found is run next.
    if (told && quiet && !(place && subject === null && codeOf(started) === 0)) {
      yield* quiet(told);
      const made = yield* madeText(c.dir, p, started);
      if (made) yield* quiet(made);
    }
  });
  let only: string | undefined;
  if (about !== undefined && place) {
    const records = yield* subjectsOf(c.dir, place), found = findRecord(records, about);
    if (found.length !== 1) return yield* new CannotRun({ message: found.length ? `"${about}" could be ${found.map((x) => `${named(type, x, records.get(x))} (${x})`).join(", or ")}. Name one by its id` : `no open ${type} is called "${about}". ${records.size ? `There is ${[...records].slice(0, 10).map(([x, v]) => `${named(type, x, v)} (${x})`).join(", ")}` : "There is none"}` });
    only = found[0]!;
    yield* run(only, ` for ${named(type, only, records.get(only))}`);
  } else {
    if (!place || activitiesOf(p, "intake").length) yield* run(null, "");
    if (place) {
      if (!(yield* Keeper)(c.dir).runs.scheduled) return yield* new CannotRun({ message: `${process} runs once for each ${type}, and what is due is not worked out on Postgres yet. Name one with --for` });
      const due = (yield* dueAmong(c.dir, now().toISOString(), [fact])).filter((e) => e.subject !== null && e.status === "due"), records = yield* subjectsOf(c.dir, place);
      for (const e of due) yield* run(e.subject, ` for ${named(type, e.subject!, records.get(e.subject!))}`);
      if (quiet && !due.length && !(yield* openQuestions(c.dir, { process })).length) yield* quiet(records.size ? `Nothing to do now: ${process} runs once for each ${type}, and none of the ${records.size} it knows is due. Name one with --for to run it all the same.` : `Nothing to do now: ${process} runs once for each ${type}, and there is none yet.`);
    }
  }
  const questions = yield* openQuestions(c.dir, { process, subject: only }), codes = runs.map((r) => codeOf(r.started));
  if (c.json) yield* out(JSON.stringify({ runs, questions }, null, 2));
  else if (c.prompt && questions.length) { const code = yield* putAll(c, { process, subject: only }, c.prompt); if (code !== null && !(yield* openQuestions(c.dir, { process, subject: only })).length) return code; }
  else yield* show(c, questions, true);
  return questions.length || codes.includes(UNDER_WAY) ? UNDER_WAY : codes.includes(1) ? 1 : codes.includes(INCOMPLETE) ? INCOMPLETE : 0;
});

/** One answer given before, as a person reads it. Pure. */
const answerText = (a: GivenAnswer): string => [
  `Answer ${a.code}. ${a.program.title} (${a.program.id}). ${a.by} answered on ${dayOf(a.at)}.`, "", indent(named(a.type, a.record.id, a.record.value).replace(/^./, (x) => x.toUpperCase())), indent(a.says, "    "), "",
  a.closed === null ? `  naive process change ${a.code}` : `  It can no longer be changed here: ${a.closed}.`].join("\n");

/** The answers a person gave that they may look at again, of every process or of one. */
const answers = Effect.fnUntraced(function* (c: Call, id: string | undefined): Effect.fn.Return<number, NaiveError, VentureServices> {
  const process = id?.slice(id.indexOf("/") + 1), given = yield* answersGiven(c.dir, allPrograms.filter((p) => process === undefined || p.id === process));
  if (c.json) yield* out(JSON.stringify({ answers: given.map((a) => ({ code: a.code, process: a.program.id, task: a.task, record: a.record.id, by: a.by, at: a.at, says: a.says, closed: a.closed })) }, null, 2));
  else yield* out(given.length ? given.map(answerText).join("\n\n") : "No answer you gave can be changed this way. Most processes do not say yet how an answer of theirs is changed.");
  return 0;
});

/** Asks one answered question again. The old answer stands until a new one is given. */
const change = Effect.fnUntraced(function* (c: Call, code: string): Effect.fn.Return<number, NaiveError, VentureServices> {
  const a = (yield* answersGiven(c.dir, allPrograms)).find((x) => x.code === code.toLowerCase());
  if (!a) return yield* new CannotRun({ message: `no answer ${code} was given, or it was changed since. naive process answers lists the ones you may change` });
  if (a.closed !== null) return yield* new CannotRun({ message: `that answer can no longer be changed here: ${a.closed}` });
  const { subject } = a, ran = yield* startRun(a.program, c.dir, { subject, again: { task: a.task, record: a.record.id }, saved: c.saved });
  const told = outcomeText(a.program, ran, ""), questions = yield* openQuestions(c.dir, { process: a.program.id, subject: subject || undefined });
  if (c.json) yield* out(JSON.stringify({ runs: [{ subject: subject || null, started: ran }], questions }, null, 2));
  else { if (told) yield* out(told); yield* show(c, questions, true); }
  return codeOf(ran);
});

/** Runs a finished run again from the step a person names, or lists its steps when they name none. */
const rerun = Effect.fnUntraced(function* (c: Call, run: string, step: string | undefined): Effect.fn.Return<number, NaiveError, VentureServices> {
  const line = yield* (yield* Keeper)(c.dir).runs.ran(run);
  if (!line) return yield* new CannotRun({ message: `there is no finished run ${run} here` });
  const p = line.program ? allPrograms.find((x) => programKey(x) === line.workflow) : undefined;
  if (!p) return yield* new CannotRun({ message: `run ${run} is a run of ${line.workflow}, which is no process of this version of Naive` });
  if (step === undefined) {
    const steps = activitiesOf(p, line.for ? "subject" : "intake"), done = new Set(line.steps);
    if (c.json) yield* out(JSON.stringify({ run, process: p.id, steps: steps.map((s) => ({ step: s, title: p.activities[s]!.title, met: done.has(s) })) }, null, 2));
    else yield* out([`${p.title} (${p.id}). Name the step to run it again from:`, ...steps.map((s) => `  ${s}  ${p.activities[s]!.title}${done.has(s) ? "" : ", which that run did not finish"}`), "", `  naive process rerun ${run} --from <step> --by <you>`].join("\n"));
    return 0;
  }
  const who = yield* personOf(c.dir, c.by);
  if ("why" in who) return yield* new CannotRun({ message: `not run again: ${who.why.replace("only a person answers a process", "only a person runs one again").replace("who is answering", "who asks")}` });
  const ran = yield* startRun(p, c.dir, { rerun: { run, step, by: who.by }, saved: c.saved }), about = { process: p.id, subject: line.for };
  const questions = yield* openQuestions(c.dir, about);
  if (c.json) { yield* out(JSON.stringify({ runs: [{ subject: line.for ?? null, started: ran }], questions }, null, 2)); return codeOf(ran); }
  if (ran.kind === "ran") {
    const kept = [...new Set(ran.trace.lines.filter((l) => l.carried).map((l) => l.activity))];
    yield* out(`Running it again from "${p.activities[step]!.title}", ${who.by}. ${kept.length ? `Taken over as they stand: ${kept.map((s) => `"${p.activities[s]!.title}"`).join(", ")}.` : "Nothing before it could be taken over, so every step runs again."}`);
  }
  const told = outcomeText(p, ran, ""), made = yield* madeText(c.dir, p, ran);
  if (told) yield* out(told);
  if (made) yield* out(made);
  yield* show(c, questions, true);
  return codeOf(ran);
});

/** Gives one answer from the flags. */
const answer = Effect.fnUntraced(function* (c: Call, word: Answer, code: string, changes: readonly Change[], why: string | undefined, until: string | undefined): Effect.fn.Return<number, NaiveError, VentureServices> {
  const found = (yield* openQuestions(c.dir)).filter((q) => q.code === code.toLowerCase()), [q] = found;
  if (!q || found.length > 1) return yield* new CannotRun({ message: `no question ${code} waits for an answer. It was answered already, or what it asks about has changed. naive process lists what is asked now` });
  const who = yield* personOf(c.dir, c.by);
  if ("why" in who) return yield* new CannotRun({ message: `not answered: ${who.why}` });
  const got = saidOf(q, word, changes, why, until);
  if ("why" in got) return yield* new CannotRun({ message: `not answered: ${got.why}` });
  const only = { process: q.program.process, subject: q.subject ?? undefined }, before = new Set((yield* openQuestions(c.dir, only)).map((x) => x.code));
  const ran = yield* give(c, q, got.said, who.by), next = yield* openQuestions(c.dir, only);
  if (c.json) yield* out(JSON.stringify({ runs: [{ subject: q.subject, started: ran }], questions: next }, null, 2));
  else {
    // A question the person has seen already is only counted, so what is new is what they read.
    const seen = next.filter((x) => before.has(x.code) && x.code !== q.code);
    yield* show(c, next.filter((x) => !seen.includes(x)), true);
    if (seen.length) yield* out(`\n${seen.length === 1 ? "1 question you have seen still waits" : `${seen.length} questions you have seen still wait`}: ${seen.map((x) => x.code).join(", ")}. naive process shows ${seen.length === 1 ? "it" : "them"}.`);
  }
  return codeOf(ran);
});

/** One `naive process` command on a business, and its exit code. `prompt` is the terminal a person sits at, or null. */
export const processCommand = Effect.fn("processCommand")(function* (dir: string, args: readonly string[], prompt: Prompt | null): Effect.fn.Return<number, NaiveError, VentureServices> {
  if (args.includes("--help")) { yield* out(USAGE); return 0; }
  const values = new Map<string, string[]>(), words: string[] = [], usage = (why: string) => new CannotRun({ message: `${why}\n${USAGE}` });
  for (let i = 0; i < args.length; i++) {
    const a = args[i]!;
    if (a === "--json" || a === "--quiet") values.set(a, []);
    else if (["--for", "--from", "--by", "--why", "--until", "--set", "--fixtures"].includes(a)) {
      const v = args[++i];
      if (v === undefined) return yield* usage(`${a} needs something after it.`);
      values.set(a, [...(values.get(a) ?? []), v]);
    } else if (a.startsWith("--")) return yield* usage(`naive process has no ${a}.`);
    else words.push(a);
  }
  const one = (k: string): string | undefined => values.get(k)?.at(-1), [first, second, ...more] = words;
  const file = one("--fixtures"), saved = file === undefined ? undefined : (yield* readJson(file)) as SavedAnswers;
  const json = values.has("--json"), c: Call = { dir, by: one("--by") ?? process.env.MENTURA_PERSON, saved, json, prompt: json ? null : prompt };
  if (first === "rerun") {
    if (!second || more.length || ["--set", "--why", "--for"].some((k) => values.has(k))) return yield* usage("rerun takes one finished run, named by its id.");
    return yield* rerun(c, second, one("--from"));
  }
  if (values.has("--from")) return yield* usage("--from goes with rerun.");
  if (isAnswer(first)) {
    if (!second || more.length || values.has("--for")) return yield* usage(`${first} answers one question, named by its code.`);
    const typed = values.get("--set") ?? [], changes = typed.map(changeOf), bad = typed.find((_, i) => changes[i] === null);
    if (bad !== undefined) return yield* usage(`--set takes <field>=<value>, not ${bad}.`);
    return yield* answer(c, first, second, changes.filter((x) => x !== null), one("--why"), one("--until"));
  }
  if (values.has("--until")) return yield* usage("--until goes with a no: the day to ask you again.");
  if (first === "now" && second === undefined && !["--set", "--why", "--for"].some((k) => values.has(k))) {
    if (!(yield* sayNow(c, [])) && !values.has("--quiet")) yield* out("Nothing that cannot wait. naive process shows what waits for your answer, and naive due what is due.");
    return 0;
  }
  if (first === "answers" || first === "change") {
    if (more.length || ["--set", "--why", "--for"].some((k) => values.has(k)) || (first === "change" && !second)) return yield* usage(first === "change" ? "change takes one answer, named by its code." : "answers takes one process, or none.");
    return yield* first === "change" ? change(c, second!) : answers(c, second);
  }
  if (second !== undefined) return yield* usage(isAnswer(second) ? `Name the question by its code: naive process ${second} <question>.` : `naive process takes one process at a time.`);
  if (values.has("--set") || values.has("--why")) return yield* usage("--set and --why go with an answer.");
  return yield* first === undefined ? values.has("--for") ? usage("--for goes with a process id.") : list(c) : start(c, first, one("--for"));
});

/** The last line of every question an assistant shows, so that it leaves the answer to the person. */
export const LEAVE_IT = "Show the person each question above in the words it is written in, with its command. Only they answer, in their own terminal. Do not answer for them and do not run the command yourself.";

/**
 * The same command for an assistant: it starts a process, carries it on, or lists what is asked, and gets back the text a
 * person reads. It takes no answer, so there is no way through here to give one, whatever the assistant sends.
 */
export const processForAssistant = Effect.fn("processForAssistant")(function* (dir: string, asked: { readonly process?: string | undefined; readonly for?: string | undefined }): Effect.fn.Return<string, NaiveError, VentureServices> {
  const id = asked.process?.trim(), about = asked.for?.trim();
  if (id !== undefined && !/^([a-z-]+\/)?\d+(\.\d+){2}$/.test(id)) return yield* new CannotRun({ message: `there is no process ${id}. A process has an id of three numbers, such as 6.2.2` });
  if (about !== undefined && id === undefined) return yield* new CannotRun({ message: "name the process too: for goes with a process id" });
  const lines: string[] = [], keep = (...said: readonly unknown[]): void => { lines.push(said.map(String).join(" ")); };
  const page: Console.Console = Object.assign(Object.create(globalThis.console), { log: keep, error: keep, warn: keep });
  const args = [...(id === undefined ? [] : [id]), ...(about === undefined ? [] : ["--for", about])];
  const code = yield* processCommand(dir, args, null).pipe(Effect.provideService(Console.Console, page));
  return [lines.join("\n").trim(), ...(code === UNDER_WAY ? [LEAVE_IT] : [])].join("\n\n");
});

const sentence = (text: string): string => `${text.replace(/^[a-z](?=[a-z]* )/, (c) => c.toUpperCase())}${/[.\n\]]$/.test(text) ? "" : "."}`;

/** The terminal this process runs at, or null when nobody sits at one or an agent is acting. */
const terminal = (): { readonly prompt: Prompt; readonly close: () => void } | null => {
  if (!process.stdin.isTTY || !process.stdout.isTTY || actingAgent() !== null) return null;
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  const closed = new Promise<null>((settle) => rl.once("close", () => settle(null)));
  return { prompt: (line) => Effect.promise(() => Promise.race([rl.question(line).catch(() => null), closed])), close: () => rl.close() };
};

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir = ".", ...args] = process.argv.slice(2), at = terminal();
  // A refusal is printed as it is said, with no word before it for the kind of error it is.
  const put = (where: string) => processCommand(where, args, at?.prompt ?? null);
  const { isOnPostgres, signedIn, signOut } = await import("../signed-in.ts");
  const code = await runMain((isOnPostgres() ? signedIn(put) : put(dir)).pipe(Effect.catchTags({
    CannotRun: (e) => Effect.as(err(sentence(e.message)), 2),
    Refused: (e) => Effect.as(err(sentence(e.message)), 1),
  })));
  at?.close();
  await signOut();
  if (code !== undefined) process.exitCode = code;
}
