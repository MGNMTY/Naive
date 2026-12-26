// 3.2.2.4 "Assess brand performance management": when a mention of the business in public does not fit what its brand is
// meant to be, one question on what to change. Whether a mention fits is the worker's to say, and it may say that every
// one does. The figures behind it are worked out on every read and stored nowhere.
//
// The question is named after the first mention it rests on. Mentions that come in while it is open join it. After a person
// has answered, only a mention made after the answer can start the next one.
import { placeOf } from "../../../../../engine/program/acts.ts";
import type { Facts, Guard } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MarketingDesignSystem } from "../../../../../records/types/marketing-design-system.record.ts";
import { LEAVE, questionAsked, questionTasks, type Occasion, type Topic, type Words } from "../../one-open-question.ts";
import { all, citesWrongly, says } from "../../what-the-records-say.ts";

const BRAND = MarketingDesignSystem.id, IDS = "brand-change-";

/** What was said of the business in public, oldest first. What a buyer says on a call is about that sale. */
const mentions = (f: Facts): readonly Interaction[] => all(f, Interaction).filter((x) => x.kind === "mention" && x.outcome !== undefined && x.outcome.trim() !== "").toSorted((a, b) => a.happened_at < b.happened_at ? -1 : a.happened_at > b.happened_at ? 1 : 0);
const aimOf = (f: Facts): MarketingDesignSystem | undefined => all(f, MarketingDesignSystem)[0];

/** What the brand is meant to be, in the words code looks for: its traits, or the statement when it names none. */
const aim = (b: MarketingDesignSystem): string => {
  const traits = b.ethos.traits ?? [];
  return traits.length > 1 ? `${traits.slice(0, -1).join(", ")} and ${traits.at(-1)}` : traits[0] ?? b.ethos.statement;
};
const citedIn = (w: Pick<Words, "reasons">): ReadonlySet<string> => new Set(w.reasons.flatMap((r) => (r.citations ?? []).map((c) => c.ref)));
const ends = (text: string, words: string): boolean => says(text, words) && says(text.slice(-words.length - 2), words);

const wrongWith = (b: MarketingDesignSystem, heard: readonly Interaction[]) => (w: Words): string | null => {
  const meant = `meant to be ${aim(b)}`, known = new Map<string, unknown>([[BRAND, b], ...heard.map((m) => [m.id, m] as const)]), cited = citedIn(w), quoted = heard.filter((m) => cited.has(m.id));
  if (![...w.off, ...w.candidates.map((c) => c.id)].includes(LEAVE)) return `one choice is to leave the brand as it is, with the id ${LEAVE}`;
  if (!says(w.question, meant) || !w.reasons.some((r) => (r.citations ?? []).some((c) => c.ref === BRAND) && ends(r.claim, meant))) return `the question and a reason have to say what the brand is ${meant}`;
  if (!quoted.length || !quoted.some((m) => says(w.question, m.outcome!))) return "the question has to quote a mention it rests on";
  if (!w.candidates.some((c) => b.choices.some((x) => says(`${c.label} ${c.why ?? ""}`, x.choice)))) return "no choice says which of the brand's choices it would change, in the words it is kept in";
  const lost = w.candidates.flatMap((c) => c.evidence ?? []).find((e) => !known.has(e));
  if (lost !== undefined) return `a choice rests on ${lost}, which is no mention or aim there is now`;
  return w.reasons.map((r) => citesWrongly(r, known)).find((x) => x !== null) ?? null;
};

const occasions = (f: Facts): readonly Occasion[] => {
  const b = aimOf(f), heard = mentions(f), mine = all(f, DecisionRecord).filter((d) => d.id.startsWith(IDS));
  if (!b) return [];
  const settledAt = (d: DecisionRecord): string => d.decided_at ?? d.withdrawn_at ?? "", settled = mine.filter((d) => d.status === "decided" || d.status === "withdrawn").toSorted((x, y) => settledAt(x) < settledAt(y) ? -1 : 1);
  const waiting = mine.find((d) => d.status === "open") ?? mine.find((d) => d.status === "deferred"), last = settled.at(-1), stands = waiting ?? last;
  const shown = (of: readonly Interaction[]) => ({ brand: { id: BRAND, meant_to_be: aim(b), ethos: b.ethos, choices: b.choices }, mentions: of.map(({ id, happened_at, about, outcome, sentiment }) => ({ id, happened_at, about, outcome, sentiment })) });
  const cited = stands ? citedIn({ reasons: stands.reasons ?? [] }) : new Set<string>(), first = heard.find((m) => cited.has(m.id)), newest = heard.findLast((m) => cited.has(m.id));
  // Mentions made from the first one it rests on belong to a waiting question. An answered one keeps to those it was asked about.
  const its = heard.filter((m) => cited.has(m.id) || (waiting !== undefined && m.happened_at > (first?.happened_at ?? ""))), since = heard.filter((m) => !cited.has(m.id) && m.happened_at > (last ? settledAt(last) : ""));
  return [
    ...(stands ? [{ id: stands.id, stands, opens: false, settled: {}, shown: shown(its), wrong: wrongWith(b, its), news: its.some((m) => !cited.has(m.id) && m.happened_at > (newest?.happened_at ?? "")) }] : []),
    ...(waiting || !since.length ? [] : [{ id: null, named: (w: Words) => { const c = citedIn(w), at = since.find((m) => c.has(m.id)); return at ? `${IDS}${at.id}` : null; }, stands: undefined, opens: true, settled: {}, shown: shown(since), wrong: wrongWith(b, since) }]),
  ];
};

export const heardOf: Guard = {
  says: "the design system says what the brand is meant to be, and a mention says what was said of the business",
  reads: [MarketingDesignSystem, Interaction].map(placeOf),
  lacks: (f) => [...(aimOf(f) ? [] : ["what the brand is meant to be (the marketing design system)"]), ...(mentions(f).length ? [] : ["a mention that holds what was said (an interaction)"])].join(" and "),
  holds: (f) => aimOf(f) !== undefined && mentions(f).length > 0,
};

const RULES = `question says what the brand is meant to be, exactly as "meant to be" followed by meant_to_be as shown, quotes in its own words the mention that shows it best, and asks what should change. candidates holds each change that could close the gap, and leaving the brand as it is with the id ${LEAVE}. A change names the choice of the brand it would alter in the words that choice is kept in, and gets a short id that says what it does. Give each a short label, a why that makes its honest case, proposed_by with kind agent, and in evidence the ids of the records it rests on. reasons holds one claim that ends with the same words on what the brand is meant to be, citing ref ${BRAND} with locator ethos.traits, or ethos.statement when it names no traits, and one claim for each mention, quoting its outcome word for word and citing its id with locator outcome. Say nothing of the brand or of a mention that is not shown.`;
export const prompts = {
  open: { id: "openBrandChange", text: `Read what was said of this business in public and hold it against what its brand is meant to be. A mention does not fit when what the person met is something else than what the brand is meant to be. A complaint about something other than the brand, such as a price or a late delivery, says nothing about that. When every mention fits, answer with an empty array. Otherwise draw up one question for a person on what to change, resting on the mentions that do not fit and on no other. Give it the id brand-change; code names it after its first mention. ${RULES}` },
  again: { id: "redrawBrandChange", text: `Nobody has answered this question yet, and a record behind it changed or a mention came in: no_longer_holds says what no longer holds. Draw it up again from what is shown. A new mention joins it only when it does not fit the brand either. now holds the words as they are. Keep word for word what still holds. ${RULES}` },
  propose: { id: "proposeBrandChange", text: `A person answered this question, and a record behind it has changed since: no_longer_holds says what. The answer stays in force. Weigh again what should change, from the records as they are now. When something else is now the better answer, write proposed with its id in answer and drafted_by with kind agent. When that is none of the choices there, add it to candidates with an id nobody used, a label, a why, proposed_by with kind agent, and in evidence the ids ${BRAND} and of the mentions it rests on. Do not reword a choice that is there. When the answer still holds, answer with an empty array.` },
} as const;

const topic: Topic = { at: "3.2.2.4", ids: [IDS], reads: [MarketingDesignSystem, Interaction], occasions, prompts, wordsTheQuestion: true, mayFindNothing: true, addsChoices: true };
export const changeTasks = questionTasks(topic);
export const changeAsked = questionAsked(topic);
