// How 12.4.5 asks another function for a record, and how it asks a person to decide. Code writes a request or a decision
// once, keeps it true for as long as nobody has answered it, and asks again when what was answered is no longer what is
// asked. So a yes never carries more than the person read. A request names no function: the record type's owner answers it.
// Pure.

import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { requestIdFor, type About } from "../../../../engine/program/request-id.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import type { DecisionRecord as Decision, LegalMatter as Matter, Request as RequestRecord } from "../../../../records/types/records.d.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { basisRef } from "./records.ts";

/** The agent every question and request of this function is drafted by. */
export const DRAFTED_BY = { kind: "agent", id: "external-relationships-agent" } as const;

type Named = { readonly id: string };
const after = (id: string, base: string): number | null => id === base ? 1 : id.startsWith(`${base}-`) && /^\d+$/.test(id.slice(base.length + 1)) ? Number(id.slice(base.length + 1)) : null;
/**
 * The records written for one thing, oldest first: `x`, then `x-2` or a later number for each time it was asked again. An
 * id alone could belong to a thing named `x-2`, so a record counts only when it names the thing itself.
 */
export const seriesOf = <T extends Named>(records: readonly T[], base: string, names: (_r: T) => boolean): readonly T[] =>
  records.flatMap((r) => { const n = after(r.id, base); return n !== null && names(r) ? [{ n, r }] : []; }).toSorted((a, b) => a.n - b.n).map((x) => x.r);
const numbered = (base: string, n: number): string => n === 1 ? base : `${base}-${n}`;
/** The first number of a series that no record has. */
const freeNumber = (records: readonly Named[], nth: (_n: number) => string): number => {
  const taken = new Set(records.map((r) => r.id));
  for (let n = 1; ; n++) if (!taken.has(nth(n))) return n;
};
/** The first id of a series that no record has. */
export const freeId = (records: readonly Named[], base: string): string => numbered(base, freeNumber(records, (n) => numbered(base, n)));
const alike = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** One thing this process needs from a record type's owner. `on` is what it is for beside the matter. */
export type Ask = {
  readonly wants: RecordHandle; readonly matter: Matter; readonly on: readonly [RecordHandle, string]; readonly about: string; readonly from: string;
  /** The part of `about` a yes holds for, such as `Room for 1,800 USD in the budget`. When it changes after the yes, it is asked for again. */
  readonly figure?: string;
  /** Asked once and never again, because it carries out one decision a person took. */
  readonly once?: true;
};
const requests = (f: Facts): readonly RequestRecord[] => (f.records.get(placeOf(Request)) ?? []).map((r) => r.value as RequestRecord);
/** What an ask is about, the nth time it is made. One firm may be asked about in two matters, so the matter's id stands before the firm's. */
const subjectOf = ({ on: [type, on], matter, once }: Ask, n = 1): About => ({ type, id: numbered(on.startsWith(matter.id) || once ? on : `${matter.id}-${on}`, n) });
const baseOf = (a: Ask): string => requestIdFor(a.wants, subjectOf(a));
const basisOf = (a: Ask): readonly string[] => [...new Set([basisRef(LegalMatter, a.matter.id), basisRef(...a.on)])];
/** The last request made for an ask, or null when nobody asked yet. */
export const askedFor = (f: Facts, a: Ask): RequestRecord | null => seriesOf(requests(f), baseOf(a), (r) => r.wants === a.wants.id && basisOf(a).every((b) => r.basis?.includes(b))).at(-1) ?? null;
const waits = (r: RequestRecord): boolean => (r.status ?? "requested") === "requested";

const DROPPED = "Do nothing: ";
/** The requests to write: those nobody made yet, and those whose figure changed since they were answered. */
export const toRaise = (f: Facts, asks: readonly Ask[]): readonly Rec[] => asks.flatMap((a): readonly Rec[] => {
  const last = askedFor(f, a);
  // Somebody closed a request that said to do nothing, and now the thing is needed again.
  const spent = last !== null && !waits(last) && last.about.startsWith(DROPPED);
  if (last && !spent && (a.once || waits(last) || a.figure === undefined || last.about.includes(a.figure))) return [];
  const n = freeNumber(requests(f), (at) => requestIdFor(a.wants, subjectOf(a, at))), id = requestIdFor(a.wants, subjectOf(a, n));
  return [{ id, value: { id, wants: a.wants.id, about: a.about, from: a.from, basis: [...basisOf(a)], raised: f.today, status: "requested" } satisfies RequestRecord }];
});
/**
 * The requests nobody answered yet that no longer say what is needed, as they should read. One that is not needed any
 * more, of the activity in `from`, says so and gives no figure, because a program cannot withdraw a request.
 */
export const toCorrect = (f: Facts, from: string, m: Matter, asks: readonly Ask[]): readonly Rec[] => {
  const mine = asks.filter((a) => a.matter.id === m.id), standing = new Map(mine.flatMap((a) => { const r = askedFor(f, a); return r ? [[r.id, a] as const] : []; }));
  return requests(f).filter((r) => r.from === from && waits(r) && r.basis?.includes(basisRef(LegalMatter, m.id))).flatMap((r): readonly Rec[] => {
    const a = standing.get(r.id);
    if (a) return r.about === a.about ? [] : [{ id: r.id, value: { ...r, about: a.about } satisfies RequestRecord }];
    return r.about.startsWith(DROPPED) ? [] : [{ id: r.id, value: { ...r, about: `${DROPPED}${basisRef(LegalMatter, m.id)} no longer calls for this` } satisfies RequestRecord }];
  });
};
/** The requests of one activity that somebody approved and that are not needed any more, by id. */
export const overtaken = (f: Facts, from: string, m: Matter, asks: readonly Ask[]): readonly string[] => {
  const standing = new Set(asks.map((a) => askedFor(f, a)?.id));
  return requests(f).filter((r) => r.from === from && r.status === "approved" && r.basis?.includes(basisRef(LegalMatter, m.id)) && !standing.has(r.id)).map((r) => r.id);
};
/** The requests that are not as they should be, by id. */
export const owed = (f: Facts, from: string, ms: readonly Matter[], asks: readonly Ask[]): readonly string[] => [...toRaise(f, asks), ...ms.flatMap((m) => toCorrect(f, from, m, asks))].map((r) => r.id);

/** One question for a person: a decision, without the parts every one of them has. */
export type Question = Pick<Decision, "question" | "options" | "candidates" | "reasons" | "due" | "note" | "class"> & {
  readonly base: string;
  /** The files the question is about. A decision belongs to the question only when its reasons cite them all. */
  readonly on: readonly string[];
  /**
   * Whether an answer holds only for the candidates the person was offered. Each candidate's id then says what it covers,
   * such as `pay-1800-usd-to-ruiz`, and the question is put again when a candidate changes.
   */
  readonly exact?: true;
};
const decisions = (f: Facts): readonly Decision[] => (f.records.get(placeOf(DecisionRecord)) ?? []).map((r) => r.value as Decision);
/** The files a decision's reasons cite. */
export const citedIn = (d: Decision): readonly string[] => (d.reasons ?? []).flatMap((r) => (r.citations ?? []).flatMap((c) => c.ref ?? []));
/** Every time a question was put to a person, oldest first. */
export const askedOn = (f: Facts, base: string, on: readonly string[]): readonly Decision[] => seriesOf(decisions(f), base, (d) => { const cited = new Set(citedIn(d)); return on.every((ref) => cited.has(ref)); });
export const lastAsked = (f: Facts, q: Pick<Question, "base" | "on">): Decision | null => askedOn(f, q.base, q.on).at(-1) ?? null;
const isOpen = (d: Decision): boolean => d.status === "open" || d.status === "deferred";
const stands = (d: Decision, q: Question): boolean => !q.exact || (q.candidates ?? []).every((c) => d.candidates?.some((x) => x.id === c.id));
type Body = Omit<Question, "base" | "on" | "exact">;
const bodyOf = ({ base: _base, on, exact: _exact, reasons, ...q }: Question): Body => ({
  ...q,
  reasons: (reasons ?? []).map((r) => r.citations?.length ? r : { ...r, citations: [{ ref: on[0]! }] }),
});

/** The questions to put: those never asked, and those whose answer was given to other terms. */
export const toPut = (f: Facts, qs: readonly Question[]): readonly Rec[] => {
  const ids: Named[] = [...decisions(f)];
  return qs.flatMap((q): readonly Rec[] => {
    const last = lastAsked(f, q);
    if (last && (isOpen(last) || stands(last, q))) return [];
    const id = freeId(ids, q.base);
    ids.push({ id });
    return [{ id, value: { id, ...bodyOf(q), status: "open", provenance: { drafted_by: DRAFTED_BY } } satisfies Decision }];
  });
};
/** The open questions that no longer say what the records say, as they should read. What a person added stays: a reason with no citation, since code cites a file in each of its own, a candidate they put in or took out, the note, and an earlier day. */
export const toReword = (f: Facts, qs: readonly Question[]): readonly Rec[] => qs.flatMap((q): readonly Rec[] => {
  const last = lastAsked(f, q);
  if (!last || last.status !== "open") return [];
  const now = bodyOf(q), theirs = (last.reasons ?? []).filter((r) => !r.citations?.length);
  const kept = (last.candidates ?? []).filter((c) => c.withdrawn_by !== undefined || c.proposed_by.id !== DRAFTED_BY.id), ids = new Set(kept.map((c) => c.id));
  const candidates = [...(now.candidates ?? []).filter((c) => !ids.has(c.id)), ...kept], due = last.due && (!now.due || last.due < now.due) ? last.due : now.due;
  const { note: _note, ...rest } = now;
  const next = { ...rest, ...(candidates.length ? { candidates } : {}), ...(due ? { due } : {}), reasons: [...now.reasons ?? [], ...theirs] };
  return Object.entries(next).every(([k, v]) => alike(last[k as keyof Decision], v)) ? [] : [{ id: last.id, value: { ...last, ...next } satisfies Decision }];
});
/** The fields of a question code keeps true while nobody answered it. */
export const KEPT_TRUE = ["question", "options", "candidates", "reasons", "due"] as const;
/** The questions that are not as they should be, by id. */
export const unput = (f: Facts, qs: readonly Question[]): readonly string[] => [...toPut(f, qs), ...toReword(f, qs)].map((r) => r.id);
/** The open questions of one kind that nobody needs answered any more, by id. */
export const idle = (f: Facts, prefix: string, matterFile: string, qs: readonly Question[]): readonly string[] => {
  const live = new Set(qs.map((q) => lastAsked(f, q)?.id));
  return decisions(f).filter((d) => d.id.startsWith(prefix) && isOpen(d) && d.provenance?.drafted_by.id === DRAFTED_BY.id && citedIn(d).includes(matterFile) && !live.has(d.id)).map((d) => d.id);
};
