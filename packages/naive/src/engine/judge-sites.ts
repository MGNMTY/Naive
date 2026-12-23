// The judge sites of the step checks (EE-254, EE-256, EE-258, EE-260, EE-262): the citation checks after a generate step
// whose words cite records, spend matching, and every step whose judge questions are written
// inline. The observed runner (packages/naive/src/engine/step-judge.ts) looks each up in SITES by its question file's
// site; an inline step gets a question file built from its own questions (inlineFile). Each site reuses its module's
// pure code and keeps every count, date and string comparison there, so the judge is asked only what code cannot settle.
//
//   site             steps                                   code settles                       the judge reads
//   citation-check   88 steps after a generate step whose    no cited sentence; every quote     whether each cited field
//                    words cite records                       verbatim or fabricated, and every supports the sentence
//                                                             record missing (stringCheck)       code passed on
//   spend-match      finance/monthly-spend-review            no active spend line; a line       whether a line pays for a
//                    find-unused, it/quarterly-access-review  naming a connection that is not    connection, and whether
//                    match-spend                              connected; a line no tool shares   two lines pay for one tool
//                                                             a word with (the short list)
//   step-criteria    97 steps whose questions are inline      no record written before the step; whether what the run
//                    (detector step-criteria)                 a criterion that asks for          wrote already meets each
//                                                             arithmetic, a date or word for     criterion (a Noul, or a
//                                                             word equality (codeCheckIn)        Choice over its options)
//
// citation-check and step-criteria act themselves: their call is the judge step's own, so a call that is not none runs
// the step's own agent with the task (file an open decision per sentence sent back; do the step's work), and none
// settles the step. The access review's match-spend takes its own call because that step declares
// writes; the monthly review's find-unused hands its call to propose-cuts after it. Only a person decides.

import { Effect } from "effect";
import type { JudgeAnswer, JudgeQuestion } from "../core/judge-protocol.ts";
import { noulCall, type ChoiceAnswer, type NoulAnswer } from "../core/judge-protocol.ts";
import type { QuestionFile } from "../core/judge-questions.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { entriesEffect } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { parseCited, problems, readerFor, readSupport, stringCheck, strings, supportRequest, type Checked, type Read } from "./citations.ts";
import { isConnected } from "./kinds/connection.ts";
import { shareable, WORK, type Step } from "./run-proof.ts";
import { active, decideSpend, dupPairs, linkPairs, spendInputs, spendRequest } from "./spend-match.ts";
import { codeCheckIn } from "./step-engine.ts";
import type { Ask, JudgeSite, Line } from "./step-judge.ts";

type Answers = Readonly<Record<string, JudgeAnswer>>;
const LIVE = new Set(["write", "accept", "merge", "rollback"]);
/** How much of one record's JSON goes into a state, so the state holds what the question needs and no more. */
export const RECORD_CHARS = 4000;
/** The site of a step whose judge questions are written inline. */
export const INLINE = "step-criteria";
const pct = (p: number | undefined | null) => (typeof p === "number" ? p.toFixed(2) : "unanswered");
const bullets = (xs: readonly string[]) => xs.map((x) => `- ${x}`).join("\n");
const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A record as a state may carry it: shareable, its JSON at most RECORD_CHARS. Pure. */
export function trimmed(record: unknown): unknown {
  const body = shareable(record);
  if (body === null) return null;
  const text = JSON.stringify(body);
  return text.length > RECORD_CHARS ? `${text.slice(0, RECORD_CHARS)}...` : body;
}

/** The records this run wrote before the step: each once, by path, shareable and whole; a private or unreadable one is left out. */
export const findingsEffect = Effect.fnUntraced(function* (dir: string, run: string) {
  const fs = yield* VentureFs;
  const seen = new Map<string, { route: string | null; record: string; body: unknown }>();
  for (const l of yield* entriesEffect(dir)) {
    if (!l.agent?.session?.startsWith(`run:${run}/`) || !WORK.has(l.activity) || !l.entity || l.entity.split("/").some((s) => s.startsWith("_"))) continue;
    const text = yield* fs.readText(ventureFile(dir, l.entity)).pipe(Effect.orElseSucceed(() => null));
    const body = text === null ? null : shareable(yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: () => null }).pipe(Effect.orElseSucceed((): unknown => null)));
    if (body === null) { seen.delete(l.entity); continue; }
    seen.set(l.entity, { route: l.route ?? null, record: l.entity, body });
  }
  return [...seen.values()];
});

/** The records under a folder that went live after t (all of them before the first run), from the provenance log. */
const liveSince = Effect.fnUntraced(function* (dir: string, folder: string, t: string | null) {
  const out = new Set<string>();
  for (const l of yield* entriesEffect(dir)) if (l.entity?.startsWith(`${folder}/`) && LIVE.has(l.activity) && (!t || l.at > t)) out.add(l.entity);
  return out;
});

// ---- citation-check -------------------------------------------------------------------------------------------

/** What the step does with sentences the check sends back. Pure. */
export function citationTask(bad: readonly string[]): string {
  return `The citation check sends back ${plural(bad.length, "sentence")} that a cited record does not hold:\n${bullets(bad)}\nFile one open decision for each through the decisions route, quoting the sentence, the record and field it cites and what the check found, so a person decides whether the words or the record change. Do not rewrite the words and do not decide.`;
}

const citationSite: JudgeSite = {
  self: true,
  prepare: Effect.fnUntraced(function* ({ dir, run }) {
    const findings = yield* findingsEffect(dir, run);
    const items = findings.flatMap((f) => strings(f.body).flatMap(parseCited));
    if (!items.length) return { rule: "the records this run wrote before this step cite no record, so there is no citation to check; code decided it and no judge was asked" };
    // Only what may leave the machine is checked: a private record reads as holding no text to cite.
    const raw = readerFor(dir);
    const read: Read = (ref) => { const r = raw(ref); return r && { file: r.file, body: typeof r.body === "string" ? r.body : shareable(r.body) }; };
    const coded = stringCheck(items, read);
    const pending = coded.filter((c) => c.verdict === undefined);
    const byCode = problems(coded.filter((c): c is Checked => c.verdict !== undefined));
    if (!pending.length) {
      const rule = `code checked ${plural(items.length, "cited sentence")} against the records they cite: ${byCode.length} fabricated or unresolved, the rest the record's own words; no sentence needed the judge`;
      return byCode.length ? { rule, call: "send-back", task: citationTask(byCode) } : { rule };
    }
    return {
      ask: supportRequest(pending),
      read: (answers, line) => {
        const judged = readSupport(pending, answers, line.yes);
        const bad = [...byCode, ...problems(judged)];
        const n = (v: string) => judged.filter((j) => j.verdict === v).length;
        const p = Math.min(...judged.map((j) => j.p ?? 0));
        const said = `the judge read ${plural(pending.length, "cited sentence")} at the line ${line.yes}: ${n("supported")} supported, ${n("contradicted")} contradicted, ${n("unsupported")} unsupported${byCode.length ? `; code found ${byCode.length} fabricated or unresolved` : ""}`;
        return { call: bad.length ? "send-back" : "none", p, said, task: bad.length ? citationTask(bad) : "" };
      },
    };
  }),
};

// ---- spend-match ----------------------------------------------------------------------------------------------

const spendSite: JudgeSite = {
  prepare: Effect.fnUntraced(function* ({ dir }) {
    const { connections, spend } = yield* spendInputs(dir);
    const lines = spend.filter(active);
    if (!lines.length) return { rule: "the venture has no active spend line, so there is nothing to match; code decided it and no judge was asked" };
    const status = new Map(connections.map((c) => [c.id, c.status ?? "declared"]));
    const links = linkPairs(connections, spend), pairs = dupPairs(spend);
    const listed = new Set(links.map((p) => p.a.id));
    // Set differences, so code: a line naming a connection that is missing or not connected, and a line that names none and shares no word with a connected tool.
    const byCode = [
      ...lines.filter((s) => s.connection && !isConnected(status.get(s.connection))).map((s) => `${s.id} (${s.vendor}) names ${s.connection}, which ${status.has(s.connection ?? "") ? `is ${status.get(s.connection ?? "")}, not connected` : "is no connection of the venture"}`),
      ...lines.filter((s) => !s.connection && !listed.has(s.id)).map((s) => `${s.id} (${s.vendor}) names no connection and shares no word with a connected tool`),
    ];
    const flagTask = (xs: readonly string[]) => `Spend matching flags these lines:\n${bullets(xs)}\nPropose cancel, downgrade or keep for each as a decision for the founder, with the saving and this evidence; a person links, cancels or keeps a line.`;
    if (!links.length && !pairs.length) {
      const rule = `code compared ${plural(lines.length, "active spend line")} with the connections and found no pair worth asking about`;
      return byCode.length ? { rule: `${rule}; ${byCode.length} flagged by code`, call: "flag", task: flagTask(byCode) } : { rule: `${rule} and nothing to flag` };
    }
    return {
      ask: spendRequest(links, pairs),
      read: (answers, line) => {
        const m = decideSpend(links, pairs, answers, line.yes);
        const linked = new Set(m.links.map((l) => l.spend)), open = new Set(m.left.map((x) => x.a));
        const unpaid = [...listed].filter((id) => !linked.has(id) && !open.has(id));
        const flags = [
          ...m.links.map((l) => `${l.spend} names no connection and pays for ${l.connection} (${l.p.toFixed(2)}): set its connection if that is right`),
          ...m.duplicates.map((d) => `${d.a} and ${d.b} pay for the same tool (${d.p.toFixed(2)})`),
          ...m.overlapping.map((o) => `${o.a} and ${o.b} pay for tools that overlap (${o.p.toFixed(2)})`),
          ...unpaid.map((id) => `${id} pays for none of the connected tools it was compared with`),
          ...byCode,
          ...m.left.map((x) => `${x.a} and ${x.b}: the judge was unsure, so look yourself`),
        ];
        const ps = [...m.links.map((l) => l.p), ...m.duplicates.map((d) => d.p), ...m.overlapping.map((o) => o.p)];
        const said = `the judge read ${plural(m.asked.length, "pair")} of spend lines and connections at the line ${line.yes}: ${m.links.length} linked, ${m.duplicates.length} duplicated, ${m.overlapping.length} overlapping, ${m.left.length} unsure`;
        return { call: flags.length ? "flag" : "none", p: ps.length ? Math.min(...ps) : 0, said, task: flags.length ? flagTask(flags) : "" };
      },
    };
  }),
};

// ---- step-criteria (inline questions) -------------------------------------------------------------------------

type Inline = { id: string; type: string; criteria: string; options?: string[] };
const inlineOf = (step: Step): Inline[] | null => (Array.isArray(step.judge?.questions) ? (step.judge.questions as Inline[]) : null);

/**
 * The question file of a step whose questions are written inline: a Noul per criterion, asking whether what the run
 * wrote already meets it, and a Choice for one that lists its options. Null when the step names a question file, or
 * asks a Score, a Box or a Choice whose options come from records, which no state is built for. Pure.
 */
export function inlineFile(step: Step): QuestionFile | null {
  const qs = inlineOf(step);
  if (!qs) return null;
  const questions: Record<string, JudgeQuestion> = {};
  for (const q of qs) {
    if (q.type === "Noul") questions[q.id] = { type: "noul", instructions: "Do `findings`, the records this run wrote before this step, already meet the criterion?", criteria: { true: `They meet it: ${q.criteria}`, false: "They do not meet it yet, or say nothing about it" } };
    else if (q.type === "Choice" && q.options?.length) questions[q.id] = { type: "choice", instructions: `Which option do \`findings\`, the records this run wrote before this step, show, read against: ${q.criteria}`, criteria: Object.fromEntries(q.options.map((o) => [o, o])) };
    else return null;
  }
  return {
    site: INLINE, detector: step.judge?.detector ?? INLINE, line: { yes: 0.7, no: 0.3 }, questions,
    state: { leaves_machine: true, consent: "The venture's judge.send with judge.set_by naming a person.", redaction: "Only the records this run wrote before the step, each with its private fields kept out and its JSON trimmed." },
  };
}

const inlineSite: JudgeSite = {
  self: true,
  prepare: Effect.fnUntraced(function* ({ dir, run, step, file }) {
    const code = (inlineOf(step) ?? []).map((q) => codeCheckIn(q.criteria)).find((w): w is string => !!w);
    if (code) return { rule: `the step's criterion asks for "${code}", which code settles exactly and a judgment is weak at, so no judge was asked and its agent does the step (a code step for it is not built)`, call: "do" };
    const findings = yield* findingsEffect(dir, run);
    if (!findings.length) return { rule: "this run wrote no record before this step, so nothing can meet its criterion yet; code decided it, no judge was asked, and its agent does the step", call: "do" };
    const questions = file.questions as Record<string, JudgeQuestion>;
    return {
      ask: { state: { findings: findings.map((f) => ({ ...f, body: trimmed(f.body) })) }, questions },
      read: (answers, line) => {
        const read = Object.entries(questions).map(([id, q]) => {
          const a = answers[id];
          if (q.type === "noul") { const n = (a as NoulAnswer | undefined)?.noul; return { id, met: n === undefined ? "unsure" : noulCall(n, line), p: n, words: `${id}: ${n === undefined ? "unanswered" : `${noulCall(n, line) === "yes" ? "met" : noulCall(n, line) === "no" ? "not met" : "unsure"} at ${pct(n)}`}` }; }
          const c = a as ChoiceAnswer | undefined;
          return { id, met: "choice", p: c?.confidence, words: `${id}: ${c ? `${c.confidence >= line.yes ? c.choice : `unsure (top ${c.choice})`} at ${pct(c.confidence)}` : "unanswered"}` };
        });
        const met = read.every((r) => r.met === "yes");
        const said = `the judge read what this run wrote against the step's criterion at the line ${line.yes}: ${read.map((r) => r.words).join("; ")}`;
        return { call: met ? "none" : "do", p: Math.min(...read.map((r) => r.p ?? 0)), said, task: met ? "" : `The judge read the records this run wrote before this step against its criteria (${read.map((r) => r.words).join("; ")}), and ${read.some((r) => r.met === "choice") ? "a Choice is a reading for you to act on, never a criterion met" : "not every criterion is met yet"}. Do the step's work and write it down as records.` };
      },
    };
  }),
};

/** The step checks' judge sites, by site. */
export const STEP_SITES: Readonly<Record<string, JudgeSite>> = { "citation-check": citationSite, "spend-match": spendSite, [INLINE]: inlineSite };
