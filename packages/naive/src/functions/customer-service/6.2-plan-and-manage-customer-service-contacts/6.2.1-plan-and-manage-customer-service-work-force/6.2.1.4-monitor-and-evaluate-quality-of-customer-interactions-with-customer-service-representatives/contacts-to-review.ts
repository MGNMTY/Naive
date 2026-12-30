// 6.2.1.4 "Monitor and evaluate quality of customer interactions with customer service representatives". Which contacts of
// the last full month somebody reads again, and what is wrong with a review. The policy says how many for each person who
// handled contacts. Code picks them, by chance, so the reviews are not only the bad ones. What the reading shows is a
// person's to say, so nothing here gives a mark. Pure.

import { sha256 } from "../../../../../core/line-hash.ts";
import { placeOf } from "../../../../../engine/program/acts.ts";
import type { Check, Facts, Rec } from "../../../../../engine/program/program.ts";
import { ContactReview } from "../../../../../records/types/contact-review.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { held, record, type Due } from "../../../activity-tasks.ts";
import { inMonth, monthBack } from "../../month-figures.ts";

type Contact = Interaction & { readonly id: string };
/** The contacts one person had in a month, and how many of them are to be reviewed. Those that name nobody count as one person's. */
type Handled = { readonly contacts: readonly Contact[]; readonly wanted: number };

const checks = (f: Facts) => held(f, SupportPolicy)[0]?.quality_checks;
/** The questions the policy asks of a contact, in its own words, each once. */
const questions = (f: Facts): readonly string[] => [...new Set((checks(f)?.criteria ?? []).map((c) => c.question).filter((q) => q.trim()))];

/** The contacts with customers in a month, by who handled them. */
const handledIn = (f: Facts, month: string): readonly Handled[] => {
  const people = new Map<string, Contact[]>();
  for (const c of held(f, Interaction)) if (c.customer?.trim() && inMonth(c.happened_at, month)) {
    const by = c.by?.trim() ?? "";
    people.set(by, [...people.get(by) ?? [], c]);
  }
  return [...people.values()].map((contacts) => ({ contacts, wanted: Math.min(checks(f)?.cases_per_month ?? 1, contacts.length) }));
};

/** The contacts still to be reviewed. Their order is that of a hash of the id, which has nothing to do with what the contact was and is the same at every run. A review counts whoever wrote it, so a contact that comes in later adds none once the number is reached. */
const stillToReview = (f: Facts): readonly Contact[] => {
  if (!questions(f).length) return [];
  const reviewed = new Set(held(f, ContactReview).map((r) => r.interaction));
  return handledIn(f, monthBack(f.today, 1)).flatMap(({ contacts, wanted }) => {
    const left = contacts.filter((c) => !reviewed.has(c.id)).map((c) => ({ c, drawn: sha256(c.id) })).toSorted((a, b) => (a.drawn < b.drawn ? -1 : 1));
    return left.slice(0, Math.max(0, wanted - (contacts.length - left.length))).map(({ c }) => c);
  });
};

/** A review of each contact that is picked, without what only its reader can say. */
export const contactsToReview: Due = (f) => stillToReview(f).map((c) => record({ id: `review-${c.id}`, interaction: c.id, picked: { how: "sample" } }));

/** Whether a review still waits for its reader. One with marks was reviewed, here or by hand, and nobody is asked about it. */
export const isUnread = (r: Rec): boolean => r.value["marks"] === undefined;

const quoted = (all: readonly string[]): string => all.map((q) => `"${q}"`).join(", ");
/** What a person reads before they answer: the contact, how it was picked, and every question that needs a mark. */
export const contactShown = (r: Rec, f: Facts): string => {
  const c = held(f, Interaction).find((x) => x.id === r.value["interaction"]);
  if (!c) return r.id;
  const month = c.happened_at.slice(0, 7), by = c.by?.trim(), { contacts, wanted } = handledIn(f, month).find((h) => h.contacts.includes(c)) ?? { contacts: [c], wanted: 1 };
  return [
    `The contact is ${c.id}, kind ${c.kind}, with customer ${c.customer} on ${c.happened_at.slice(0, 10)}, about "${c.about}".`,
    ...(c.outcome ? [`What came of it: "${c.outcome}".`] : []), ...(c.link ? [`It can be read at ${c.link}.`] : []),
    `${by ? `${by} handled it.` : "The record does not say who handled it."} It was picked by chance. Your support policy has ${wanted} of the ${contacts.length} ${contacts.length === 1 ? "contact" : "contacts"} ${by ? `${by} had` : "that name nobody"} in ${month} read again.`,
    `Each of these questions of the policy needs a mark: ${quoted(questions(f))}.`,
  ].join(" ");
};

/** Why a review cannot stand, or null: a question with no mark or with two, one the policy does not ask, or a day that cannot be. */
export const reviewRefused = (r: Rec, f: Facts): string | null => {
  const v = r.value as Partial<ContactReview>, asked = questions(f), marked = (v.marks ?? []).map((m) => m.question);
  if (!marked.length) return `it has no marks, and each question of the policy needs one: ${quoted(asked)}`;
  const left = asked.filter((q) => !marked.includes(q)), other = marked.filter((q) => !asked.includes(q)), twice = [...new Set(marked.filter((q, i) => marked.indexOf(q) !== i))];
  const wrong = [
    ...(left.length ? [`marks has none for ${quoted(left)}`] : []), ...(other.length ? [`marks names ${quoted(other)}, which the policy does not ask`] : []),
    ...(twice.length ? [`marks has more than one for ${quoted(twice)}`] : []),
  ];
  if (wrong.length) return `${wrong.join(", and ")}. Give the whole list again, with one mark for each question in the policy's own words`;
  const happened = held(f, Interaction).find((c) => c.id === v.interaction)?.happened_at.slice(0, 10) ?? "";
  for (const [field, day] of [["reviewed_on", v.reviewed_on], ["told", v.told?.on]] as const) {
    if (day !== undefined && day > f.today) return `${field} says ${day}, and that day has not come`;
    if (day !== undefined && day < happened) return `${field} says ${day}, and the contact came after that, on ${happened}`;
  }
  return null;
};

/** Who gave the marks and when: what the person said, or else they themselves, today. */
export const reviewedBy = (r: Rec, f: Facts, by: string): Readonly<Record<string, unknown>> =>
  ({ marked_by: r.value["marked_by"] ?? [{ kind: "person", id: by }], reviewed_on: r.value["reviewed_on"] ?? f.today });

/**
 * Each picked contact was reviewed, or a person was asked and it is said that nobody has read it, which lowers the grade.
 * It does not hold the run open, because the forecast, the schedule and the use of time are worked out by the same run
 * and would wait with it. The next run in the same month asks again.
 */
export const reviewsAskedFor: Check = {
  says: "each contact picked from last month was reviewed, or a person said that nobody has read it yet",
  reads: [Interaction, SupportPolicy, ContactReview].map(placeOf),
  check: (f) => {
    const left = stillToReview(f).map((c) => c.id);
    return left.length ? { ok: true, why: "a person was asked about each contact that was picked", lowers: `nobody has read ${left.join(", ")} again yet` } : { ok: true, why: "no picked contact is left without a review" };
  },
};
