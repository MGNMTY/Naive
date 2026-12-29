// 3.4.2.3: who is up for a choice, the question that choice belongs to, and what is wrong with a draft of it. Each kind of
// partner has its own series of questions, and a candidate somebody was asked about in a settled one is not put up again.
import type { Facts } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { citing, ours } from "../../../reasons-and-choices.ts";
import { all, fileOf } from "../../../what-a-run-reads.ts";
import { says } from "../../../what-a-text-says.ts";
import { chosen } from "../../a-choice-beside-an-answer.ts";
import { citedWrongly, firstOf } from "../../what-is-wrong-with-a-draft.ts";
import { PROGRAM, partnerChannels, programQuestionOf } from "../3.4.2.2-design-alliance-programs-and-methods-for-selecting-and-managing-relationships/alliance-program.ts";
import { SELLS, isSalesPartner, openRisksOn, riskFile, risksUnsaid, type Sells } from "../sales-partners.ts";

export const SELECTION = "alliance-selection-";
/** Taking on nobody is always offered, so one candidate is still a choice. */
export const NONE = "None of them for now";
export const selectionQuestion = (kind: Sells): string => `Which ${kind} should the business take on next?`;

/** The partners still proposed that would sell with the business and say what for. */
const putForward = (f: Facts): readonly Partner[] => all(f, Partner).filter((p) => (p.status ?? "proposed") === "proposed" && isSalesPartner(p) && !!p.purpose?.trim());
export const canChoose = (f: Facts): boolean => partnerChannels(f).length > 0 && putForward(f).length > 0;

/** One question to put or to bring up to date: its id, its kind, and who is up. `now` is the question as it stands, if it was put. */
export type Selection = { readonly id: string; readonly kind: Sells; readonly up: readonly Partner[]; readonly now: DecisionRecord | undefined };
/** The question of each kind that somebody is up for. One that is open or put off holds back the next. */
export const selections = (f: Facts): readonly Selection[] => SELLS.flatMap((kind) => {
  const series = seriesOf(all(f, DecisionRecord), `${SELECTION}${kind}`), waits = series.findLast((d) => d.status === "open" || d.status === "deferred");
  // Whoever was in an earlier question, or was taken off this one by a person, is not put up.
  const asked = new Set(series.flatMap((d) => (d.candidates ?? []).filter((c) => d !== waits || c.withdrawn_at !== undefined).map((c) => c.id))), up = putForward(f).filter((p) => p.kind === kind && !asked.has(p.id));
  return up.length ? [{ id: waits?.id ?? (series.length ? nextOf(series, `${SELECTION}${kind}`) : `${SELECTION}${kind}-1`), kind, up, now: waits }] : [];
});

/** The records of a series, first to last: the one with the plain id, then `-2`, `-3` and on. */
const seriesOf = <T extends { readonly id: string }>(records: readonly T[], base: string): readonly T[] => {
  const nth = (id: string): number => id === base ? 1 : id.startsWith(`${base}-`) && /^\d{1,3}$/.test(id.slice(base.length + 1)) ? Number(id.slice(base.length + 1)) : 0;
  return records.filter((r) => nth(r.id) > 0).toSorted((a, b) => nth(a.id) - nth(b.id));
};
/** The next id of a series: the plain one when there is none yet. */
const nextOf = (series: readonly { readonly id: string }[], base: string): string => {
  const last = series.at(-1)?.id;
  return last === undefined ? base : `${base}-${last === base ? 2 : Number(last.slice(base.length + 1)) + 1}`;
};


/** How the agreed program says to choose, in the words of the way a person picked, or null while nothing is agreed. */
const agreedWay = (f: Facts): string | null => { const d = programQuestionOf(f); return d?.status === "decided" ? chosen(d)?.label ?? d.answer ?? null : null; };

/** All the worker is shown for one question. */
export const selectionInputs = (f: Facts, s: Selection): Readonly<Record<string, unknown>> => ({
  candidates: s.up.map((p) => ({ id: p.id, party: p.party, purpose: p.purpose, evidence: [fileOf(Partner, p.id)] })),
  partner_program: agreedWay(f) === null ? null : { cite: PROGRAM, says: agreedWay(f) },
  risks: openRisksOn(f, s.up).map((r) => ({ cite: riskFile(r), title: r.title, treatment_plan: r.treatment_plan ?? null, related: r.related })),
});

/** What is wrong with the candidates and reasons of one question, by the records as they are now, or null. */
export const selectionProblem = (d: DecisionRecord, f: Facts, s: Selection): string | null => {
  const way = agreedWay(f), risks = openRisksOn(f, s.up), mine = ours(d), left = s.up.filter((p) => !d.candidates?.some((c) => c.id === p.id)), stray = mine.filter((c) => !s.up.some((p) => p.id === c.id));
  return firstOf([
    left.length > 0 && `${left.map((p) => p.id).join(", ")} is proposed and is no candidate`,
    stray.length > 0 && `${stray.map((c) => c.id).join(", ")} is a candidate and no proposed ${s.kind} on record that says what it is for`,
    new Set(mine.map((c) => c.id)).size < mine.length && "one candidate is there twice",
    ...s.up.map((p) => { const c = mine.find((x) => x.id === p.id); return c !== undefined && !(says(c.label, p.party) && says(c.why, p.purpose)) && `the candidate ${p.id} does not name ${p.party} and say what it is for, "${p.purpose}"`; }),
    citedWrongly(d, [...(way === null ? [] : [PROGRAM]), ...risks.map(riskFile)]),
    way !== null && citing(d.reasons, PROGRAM).length > 0 && !citing(d.reasons, PROGRAM).some((r) => says(r.claim, way)) && `the reason that cites ${PROGRAM} does not say "${way}"`,
    risksUnsaid(d, risks),
  ]);
};
/** The files a candidate rests on: its partner record. */
export const candidateFiles = (c: { readonly id: string }): string[] => [fileOf(Partner, c.id)];
