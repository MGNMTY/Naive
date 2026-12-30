// How a Service Delivery activity raises what it cannot settle itself: a request for a record another function owns, or a
// decision for a person. An activity says only which ones its records call for (`wanted`). Everything else is the same for
// each of them and is written once here, so no activity can forget a part of it:
//
//   nothing raised yet                     the record is written
//   raised, still open, an input changed   its words and what it rests on are written again, under the same id
//   raised, still open, its cause is gone  a person is asked whether to withdraw it, and a no is kept on the record
//   withdrawn that way, its cause is back   it is raised anew, as `<id>-again`, because the withdrawn one is closed
//   answered by a person                   it is left as it stands
//
// What a person adds to an open decision stays on it: their own reasons are kept when ours are written again.
//
// A request is named by requestIdFor (../../engine/program/request-id.ts) after the record wanted and the record it is
// about, never after the activity that asks, so two activities that want one thing join on one request.
import { create, modify, placeOf } from "../../engine/program/acts.ts";
import { requestIdFor } from "../../engine/program/request-id.ts";
import { activity, has, task, type Activity, type Facts, type Rec, type Task } from "../../engine/program/program.ts";
import type { RecordHandle } from "../../records/record-type.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Request } from "../../records/types/request.record.ts";

/** What a request is about: a record by its type and id. For a part of a record, such as one deliverable of a job, the part's id follows the record's. Never a person, because a person's id may be their name. */
export interface Subject { readonly type: RecordHandle; readonly id: string }
/** A request the records call for. */
export interface AskFor { readonly wants: RecordHandle; readonly subject: Subject; readonly about: string; readonly basis: readonly string[] }
/** One reason of a decision: what is so, whether it speaks for or against, and the records it is read from, as type/id. */
export interface Reason { readonly claim: string; readonly kind: "for" | "against" | "context"; readonly from: readonly string[] }
/** A decision the records call for. */
export interface Decide { readonly id: string; readonly question: string; readonly options: readonly [string, string, ...string[]]; readonly reasons: readonly Reason[]; readonly class: string }

/** Every live record of a type a task named, by its handle. */
export const all = (f: Facts, type: RecordHandle): readonly Rec[] => f.records.get(placeOf(type)) ?? [];
/** How a record is named in a basis: its type and id. */
export const ref = (type: RecordHandle, r: { readonly id: string }): string => `${type.id}/${r.id}`;

interface Part {
  /** The records the activity cannot begin without. */
  readonly needs: readonly RecordHandle[];
  /** The records it reads when they are there. */
  readonly mayRead?: readonly RecordHandle[];
  /** What each record this part raises is named, up to its subject. No record named otherwise is touched. */
  readonly names: readonly [string, ...string[]];
}
export interface Requests extends Part { readonly raises: "requests"; readonly title: string; readonly wanted: (_f: Facts) => readonly AskFor[] }
export interface Decisions extends Part { readonly raises: "decisions"; readonly title: string; readonly wanted: (_f: Facts) => readonly Decide[] }

const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);
/** What a person said when they kept a record whose cause was gone. It stays until the cause is there again. */
const KEPT = "kept by a person";
/** What is kept on a record a person withdrew because its cause was gone, so a cause that comes back is told from a person who turned it down. */
const GONE = "withdrawn because nothing called for it";
const marked = (r: Rec, mark: string): boolean => r.value["note"] === mark || (r.value["basis"] as readonly string[] | undefined ?? []).includes(mark);
/** What a record is raised under now: its own word, or that word again when the record made with it was withdrawn because its cause was gone. `idOf` says which id a word makes. */
const wordNow = (f: Facts, type: RecordHandle, word: string, idOf: (_word: string) => string): string => {
  const closed = new Set(all(f, type).filter((r) => r.value["status"] === "withdrawn" && marked(r, GONE)).map((r) => r.id));
  let now = word;
  for (let n = 1; closed.has(idOf(now)); n++) now = `${word}-again${n > 1 ? `-${n}` : ""}`;
  return now;
};
/** The id a decision has now. */
export const decisionNow = (f: Facts, id: string): string => wordNow(f, DecisionRecord, id, (now) => now);
/** The id a request about this subject names it by now. */
const subjectNow = (f: Facts, wants: RecordHandle, subject: Subject): string => wordNow(f, Request, subject.id, (id) => requestIdFor(wants, { ...subject, id }));
/** The id the request for one record about one subject has now. */
export const requestNow = (f: Facts, wants: RecordHandle, subject: Subject): string => requestIdFor(wants, { ...subject, id: subjectNow(f, wants, subject) });
const cites = (r: Reason) => ({ claim: r.claim, kind: r.kind, ...(r.from.length ? { citations: r.from.map((x) => ({ ref: x })) } : {}) });

type Stored = { readonly claim?: unknown; readonly given_by?: { readonly kind?: unknown } };
const reasonsOf = (r: Rec): readonly Stored[] => r.value["reasons"] as readonly Stored[] | undefined ?? [];
/** A field as an activity hands it over. The door writes on each reason who gave it, and no activity says that. */
const handed = (r: Rec, k: string): unknown => k === "reasons" ? reasonsOf(r).map(({ given_by: _by, ...said }) => said) : r.value[k];
/** The reasons a person added to an open decision. They stay on it, after the ones the records give. */
const theirs = (r: Rec, ours: readonly Stored[]): readonly Stored[] => reasonsOf(r).filter((x) => x.given_by?.kind === "person" && !ours.some((o) => o.claim === x.claim)).map(({ given_by: _by, ...said }) => said);

/** One part's records as the store holds them, how to tell an open one, and the fields an open one is rewritten in. */
const kindOf = (at: string, p: Requests | Decisions) => p.raises === "requests"
  ? { type: Request, open: "requested", rewrites: ["about", "basis"] as const,
      records: (f: Facts): readonly Rec[] => p.wanted(f).map((w) => { const id = requestIdFor(w.wants, { ...w.subject, id: subjectNow(f, w.wants, w.subject) }); return { id, value: { id, wants: w.wants.id, about: w.about, from: at, basis: [...w.basis], raised: f.today, status: "requested" } }; }) }
  : { type: DecisionRecord, open: "open", rewrites: ["question", "options", "reasons"] as const,
      records: (f: Facts): readonly Rec[] => p.wanted(f).map((w) => ({ ...w, id: decisionNow(f, w.id) })).map((w) => ({ id: w.id, value: { id: w.id, question: w.question, options: [...w.options], reasons: w.reasons.map(cites), class: w.class, status: "open" } })) };

/**
 * The three tasks of one part, and its check. The runner always shows a task what stands at the place it writes, so that
 * is not named as a read: named, every decision anybody writes would start each of these processes again.
 */
const tasksOf = (at: string, n: number, p: Requests | Decisions) => {
  const { type, open, rewrites, records } = kindOf(at, p), mayRead = p.mayRead ?? [], ids = { ids: p.names };
  const live = (f: Facts): readonly Rec[] => all(f, type).filter((r) => p.names.some((x) => r.id.startsWith(x)));
  const also = (r: Rec, mark: string): readonly string[] => [...(r.value["basis"] as readonly string[] | undefined ?? []), mark];
  // A request another activity raised is joined and never rewritten or withdrawn from here.
  const mine = (r: Rec): boolean => p.raises === "decisions" || r.value["from"] === at;
  const compute = {
    missing: (f: Facts): readonly Rec[] => { const there = new Set(live(f).map((r) => r.id)); return records(f).filter((r) => !there.has(r.id)); },
    moved: (f: Facts): readonly Rec[] => { const want = new Map(records(f).map((r) => [r.id, r.value])); return live(f).flatMap((r) => {
      const w = want.get(r.id);
      if (!w || !mine(r) || r.value["status"] !== open) return [];
      const now = (k: string): unknown => k === "reasons" ? [...w["reasons"] as readonly Stored[], ...theirs(r, w["reasons"] as readonly Stored[])] : w[k];
      // Its cause is there, so a person's no to withdrawing it is spent. A request keeps that no in its basis, which is written again here.
      const { note, ...rest } = r.value, value = note === undefined || note === KEPT ? rest : r.value;
      return note === KEPT || rewrites.some((k) => !same(handed(r, k), now(k))) ? [{ id: r.id, value: { ...value, ...Object.fromEntries(rewrites.map((k) => [k, now(k)])) } }] : [];
    }); },
  };
  const gone = (r: Rec, f: Facts): boolean => mine(r) && r.value["status"] === open && !marked(r, KEPT) && p.names.some((x) => r.id.startsWith(x)) && !records(f).some((w) => w.id === r.id);
  const says = (r: Rec): string => String(r.value[p.raises === "requests" ? "about" : "question"]);
  const asks = { id: `${at}.N${n + 2}.withdraw`, text: "The records this was raised from no longer call for it. Yes withdraws it. No keeps it open." };
  const common = { reads: p.needs, mayRead };
  const tasks: Record<string, Task> = p.raises === "requests"
    ? { [`${at}.N${n}`]: task.code.compute({ title: p.title, act: create(Request, "id", ids), ...common, compute: compute.missing }),
        [`${at}.N${n + 1}`]: task.code.compute({ title: `${p.title}, again when a record it rests on changed`, act: { ...modify(Request, ["about", "basis"], ids), raisedHere: true }, ...common, compute: compute.moved }),
        [`${at}.N${n + 2}`]: task.person({ title: "Withdraw a request nothing calls for any more", act: { ...modify(Request, ["status", "basis"], ids), raisedHere: true }, reads: [], mayRead: [...p.needs, ...mayRead], asks, only: gone, shows: says,
          confirm: (r) => ({ status: "withdrawn", basis: also(r, GONE) }), reject: (_why, r) => ({ basis: also(r, KEPT) }) }) }
    : { [`${at}.N${n}`]: task.code.compute({ title: p.title, act: create(DecisionRecord, "id", ids), ...common, compute: compute.missing }),
        [`${at}.N${n + 1}`]: task.code.compute({ title: `${p.title}, again when a record it rests on changed`, act: modify(DecisionRecord, ["question", "options", "reasons", "note"], ids), ...common, compute: compute.moved }),
        [`${at}.N${n + 2}`]: task.person({ title: "Withdraw a decision nothing calls for any more", act: modify(DecisionRecord, ["status", "note"], ids), reads: [], mayRead: [...p.needs, ...mayRead], asks, only: gone, shows: says,
          // Who withdrew it and when is written by the door.
          confirm: { status: "withdrawn", note: GONE }, reject: () => ({ note: KEPT }) }) };
  return { tasks, lacks: (f: Facts) => compute.missing(f).map((r) => r.id), wanted: (f: Facts) => records(f).map((r) => r.id) };
};

/**
 * An activity that raises requests, decisions or both. It begins once every record its parts need is there, and is met
 * when everything its records call for is raised. `leftOut` names what it could not judge and why, for the person who
 * reads the run.
 */
export const raising = (at: string, title: string, parts: readonly [Requests | Decisions, ...(Requests | Decisions)[]], leftOut: (_f: Facts) => readonly string[] = () => []): Activity => {
  const built = parts.map((p, i) => tasksOf(at, i * 3 + 1, p)), needs = [...new Set(parts.flatMap((p) => p.needs))];
  const reads = [...new Set([...needs, ...parts.flatMap((p) => p.mayRead ?? [])].map(placeOf))];
  return activity({
    title, entry: has(...needs.map(placeOf)),
    exit: { says: "everything the records call for is asked for or put to a person", reads, check: (f) => {
      const lacks = built.flatMap((b) => b.lacks(f)), wanted = built.flatMap((b) => b.wanted(f)), left = leftOut(f);
      return lacks.length ? { ok: false, why: `not raised: ${lacks.join(", ")}` } : { ok: true, why: [wanted.length ? `raised: ${wanted.join(", ")}` : "the records call for nothing", ...left].join("; ") };
    } },
    tasks: Object.assign({}, ...built.map((b) => b.tasks)) as Activity["tasks"],
  });
};
