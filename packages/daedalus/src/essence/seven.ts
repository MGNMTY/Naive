// The seven main things of Essence's kernel for a whole system, as one repository answers their checklists (EE-798). The
// words are the standard's (the-kernel.ts). An answer points to what shows it: sentences that stand on pages of the
// repository, or a message in which a person said it. A message's words are left out where they are the person's own
// affair. An answer stops counting when a sentence is gone, so a thing goes back by itself. No state is stored, and an
// item nobody answered counts as not there.
//
// Some items say what a stakeholder agrees to, accepts or is satisfied with. No page shows that: they need the person.
import { Schema } from "effect";
import { reached, stateOf, type Alpha } from "../../../statechart/src/alpha.ts";
import { KERNEL } from "./the-kernel.ts";

const Shown = Schema.Struct({ in: Schema.NonEmptyString, says: Schema.NonEmptyString });
const Said = Schema.Struct({ by: Schema.NonEmptyString, message: Schema.String.check(Schema.isPattern(/^cmsg_\w+$/)), words: Schema.optional(Schema.NonEmptyString) });
const Answer = Schema.Struct({
  thing: Schema.String, state: Schema.String, item: Schema.String, because: Schema.optional(Schema.NonEmptyString),
  shown: Schema.optional(Schema.Array(Shown)), said: Schema.optional(Schema.Array(Said)),
  /** What is still missing. An answer that says so does not hold, whatever it shows. */
  lacks: Schema.optional(Schema.NonEmptyString),
});
/** The answers of one repository. `system` and `work` name what the seven are about. */
export const Answers = Schema.Struct({ about: Schema.String, system: Schema.NonEmptyString, work: Schema.NonEmptyString, answers: Schema.Array(Answer) });
export type Answers = typeof Answers.Type;
type Answer = typeof Answer.Type;

const keyOf = (thing: string, state: string, item: string): string => `${thing}::${state}: ${item}`;

/** The items only a person's own words answer: what a stakeholder agrees to, accepts, wants or is satisfied with. */
export const SPOKEN: ReadonlySet<string> = new Set([
  "There is agreement on the stakeholder groups to be represented. At a minimum, the stakeholders groups that fund, use, support, and maintain the system have been considered.",
  "At least one of the stakeholders wishes to make an investment in better understanding the opportunity and the value associated with addressing it.",
  "Enough of the requirements are addressed for the resulting system to be acceptable to the stakeholders.",
  "The stakeholder representatives have agreed to take on their responsibilities.",
  "The collaboration approach among the stakeholder representatives has been agreed.",
  "The stakeholder representatives support and respect the team's way of working.",
  "The stakeholder representatives have agreed upon their minimal expectations for the next deployment of the new system.",
  "The stakeholder representatives are happy with their involvement in the work.",
  "The stakeholder representatives agree that their input is valued by the team and treated with respect.",
  "The stakeholder representatives agree with how their different priorities and perspectives are being balanced to provide a clear direction for the team.",
  "The stakeholder representatives confirm that they agree that the system is ready for deployment.",
  "The stakeholders confirm that the new system meets their expectations.",
  "The stakeholders agree that the available solution is worth deploying.",
  "The stakeholders are satisfied that the solution produced addresses the opportunity.",
  "The initial set of stakeholders agrees that a system is to be produced.",
  "The stakeholders agree on the purpose of the new system.",
  "The stakeholders accept that the requirements describe an acceptable solution.",
  "The stakeholders accept the requirements as accurately reflecting what the system does and does not do.",
  "The system implementing the requirements is accepted by the stakeholders as worth making operational.",
  "The stakeholders accept the requirements as accurately capturing what they require to fully satisfy the need for a new system.",
  "The system is accepted by the stakeholders as fully satisfying the requirements.",
  "Key technical risks agreed to.",
  "The relevant stakeholders agree that the demonstrated architecture is appropriate.",
  "The performance of the system is acceptable to the stakeholders.",
  "Defect levels are acceptable to the stakeholders.",
  "The stakeholder representatives accept the system as fit-for-purpose.",
  "The stakeholder representatives want to make the system operational.",
  "Acceptance criteria are defined and agreed with client.",
  "The stakeholder(s) has accepted the resulting software system.",
  "Principles and constraints are agreed to by the stakeholders.",
  "The tool needs of the work and its stakeholders are agreed.",
]);

/** The text of each page an answer names, by its path, or null when there is no such page. */
export type Pages = ReadonlyMap<string, string | null>;
/** What stands in the way of each answered item, by its key: null when the answer holds. */
export type Facts = ReadonlyMap<string, string | null>;

const plain = (text: string): string => text.replace(/\s+/g, " ");

const wrongWith = (a: Answer, pages: Pages): string | null => {
  if (a.lacks !== undefined) return a.lacks;
  if (SPOKEN.has(a.item) && (a.said ?? []).length === 0) return "only a person can say this, and the answer names no message of one";
  if ((a.shown ?? []).length + (a.said ?? []).length === 0) return "the answer shows nothing";
  for (const s of a.shown ?? []) {
    const page = pages.get(s.in) ?? null;
    if (page === null) return `${s.in} is not there any more, and the answer rests on it`;
    if (!plain(page).includes(plain(s.says))) return `${s.in} does not say "${s.says}" any more, and the answer rests on it`;
  }
  return null;
};

/** What each answer comes to, against the pages as they stand. Pure. */
export const factsOf = (answers: Answers, pages: Pages): Facts => new Map(answers.answers.map((a) => [keyOf(a.thing, a.state, a.item), wrongWith(a, pages)]));

/** The seven things as definitions, each item decided by its answer. */
export const SEVEN: readonly Alpha<Facts>[] = KERNEL.map((t) => ({
  name: t.name,
  states: t.states.map((s) => ({
    name: s.name, description: s.description,
    checkListItem: s.checkListItem.map((item) => ({ name: item, fails: (facts: Facts) => { const key = keyOf(t.name, s.name, item); return facts.has(key) ? facts.get(key)! : "nobody has answered it"; } })),
  })),
}));

/** What is wrong with the file of answers itself: an item the standard does not have, or one answered twice. Pure. */
export const answerProblems = (answers: Answers): string[] => {
  const real = new Set(KERNEL.flatMap((t) => t.states.flatMap((s) => s.checkListItem.map((i) => keyOf(t.name, s.name, i))))), seen = new Set<string>();
  return answers.answers.flatMap((a) => {
    const key = keyOf(a.thing, a.state, a.item), twice = seen.has(key);
    seen.add(key);
    return [...(real.has(key) ? [] : [`the standard has no item ${key}`]), ...(twice ? [`${key} is answered twice`] : [])];
  });
};

/** What a person reads: the state of each thing, and what stands before its next one. With `items`, every item of every state with its answer. Pure. */
export const sevenLines = (answers: Answers, facts: Facts, items = false): string[] => {
  const said = new Map(answers.answers.map((a) => [keyOf(a.thing, a.state, a.item), a.because]));
  return SEVEN.flatMap((alpha) => {
    const at = stateOf(alpha, facts), i = alpha.states.findIndex((s) => s.name === at), next = alpha.states[i + 1];
    const about = alpha.name === "Work" ? ` (${answers.work})` : "";
    const head = `${alpha.name}${about}: ${at ?? "(no state)"}${next === undefined ? "" : `, next ${next.name}`}`;
    if (items) return [head, ...alpha.states.flatMap((s) => [`  ${s.name}: ${s.description}`, ...s.checkListItem.map((c) => { const why = c.fails(facts); return why === null ? `    holds  ${c.name} ${said.get(keyOf(alpha.name, s.name, c.name)) ?? ""}`.trimEnd() : `    not    ${c.name} ${why}`; })])];
    return [head, ...(next === undefined ? [] : next.checkListItem.flatMap((c) => { const why = c.fails(facts); return why === null ? [] : [`  "${c.name}" ${why}`]; }))];
  });
};

/** What stands between a thing and one of its states, or null when it is there. Pure. */
export const inTheWay = (thing: string, state: string, facts: Facts): string | null => {
  const alpha = SEVEN.find((a) => a.name === thing);
  return alpha === undefined ? `there is no main thing ${thing}` : reached(alpha, state, facts);
};
