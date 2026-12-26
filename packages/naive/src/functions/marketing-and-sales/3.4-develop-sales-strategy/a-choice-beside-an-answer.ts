// One more choice on a question a person has answered, with new wording or a new plan, which waits beside the answer they
// gave: 3.4.2.7, 3.4.4 and 3.4.5 each offer one. Code gives it its id, so a second change of one day waits. Pure.
import type { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { AGENT, ours, type Candidate } from "../reasons-and-choices.ts";

/** The choice a person made, when it is one of the candidates: they answer with its id or with its words. */
export const chosen = (d: DecisionRecord): Candidate | undefined => d.candidates?.find((c) => c.id === d.answer || c.label === d.answer);
/** The one choice a draft adds to a decision that is settled, or null when it adds none or several. */
export const added = (d: DecisionRecord, was: DecisionRecord): Candidate | null => {
  const more = ours(d).filter((c) => !was.candidates?.some((x) => x.id === c.id && x.label === c.label));
  return more.length === 1 ? more[0] ?? null : null;
};
/** Whether a choice may be added under this id: nothing stands under it but the wording that waits for a person now. A second change of one day waits for the next. */
export const isFree = (d: Pick<DecisionRecord, "candidates" | "proposed">, id: string): boolean => d.proposed?.answer === id || !d.candidates?.some((c) => c.id === id);
/** Why a new wording is not of the same measure as the old one, by the name it begins with, or null. */
export const otherMeasure = (was: string, now: string): string | null => { const name = was.includes(":") ? was.slice(0, was.indexOf(":")) : ""; return name && !now.startsWith(`${name}:`) ? `it does not begin with "${name}:", the measure a person chose` : null; };
/** A settled decision with one more choice on it, which waits for a person beside the one they made. */
export const withChoiceBeside = (was: DecisionRecord, c: Candidate, id: string, evidence: readonly string[]): Pick<DecisionRecord, "candidates" | "proposed"> => ({
  candidates: [...(was.candidates ?? []).filter((x) => x.id !== id), { id, label: c.label, ...(c.why ? { why: c.why } : {}), proposed_by: AGENT, evidence: [...evidence] }],
  proposed: { answer: id, drafted_by: AGENT },
});
