// 3.5.3.11 "Manage internal reviews": plans one meeting to review a finished quote, with who reads which part and when, and
// asks a person what the review found once it was held. No worker writes any of it. 3.5.3.12 reads the verdict.
import { create, modify, own, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, ofOwn, task, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { AGENT } from "../../../reasons-and-choices.ts";
import { all, verdict } from "../../../what-a-run-reads.ts";
import { dayOf, FIX, goalOf, isOurDraft, isPriced, isReady, lastMoment, notLost, READY, reviewId, reviewsOf, saleOf, text } from "../what-a-bid-rests-on.ts";

export const prompts = {
  held: { id: "sayWhatTheReviewFound", text: `Has this review been held? If it has, say yes and give when it began and ended, and in minutes what each reviewer found strong, weak, unclear or left out: one entry for each finding, with who said it and the part of the agenda it is about. In outcome, say whether the review reached a verdict, and open the summary with "${READY}" or "${FIX}". When there is something to fix, say in follow_up who fixes what.` },
};

const IDS = { ids: ["quote-review"] } as const, PLAN = ["attendees", "scheduled_for", "agenda"] as const;
const T = { plan: "3.5.3.11.N1", replan: "3.5.3.11.N2", held: "3.5.3.11.N3" } as const;

const sales = (f: Facts): readonly Opportunity[] => all(f, Opportunity);
/** The quotes to review: ours, finished, not gone out, and on a sale that is not lost. A quote with no sale on record can still be read. */
const drafts = (f: Facts): readonly Quote[] => all(f, Quote).filter((q) => { const sale = saleOf(sales(f), q); return isOurDraft(q) && (!sale || notLost(sale)); });
const toReview = (f: Facts): readonly Quote[] => drafts(f).filter(isPriced);

/** The last day the quote or what the customer asks for changed, or nothing when no record says. */
const lastChange = (f: Facts, q: Quote): string => [q.updated, ...(saleOf(sales(f), q)?.solicitation?.amendments ?? []).map((a) => a.issued_on)].filter(text).toSorted().at(-1) ?? "";
/** The review a quote is owed now, by its number, or null: the first, or the next once something changed after the last one was held. A fix made on the day of the review counts as after it. One that was called off is planned again only once something changed after the day it was planned for. */
const owed = (f: Facts, q: Quote): number | null => {
  const held = reviewsOf(f, q), last = held.at(-1), changed = lastChange(f, q);
  if (!last) return 1;
  const at = last.status === "closed" ? last.opened_at : last.status === "abandoned" ? last.scheduled_for : undefined, on = at === undefined ? null : dayOf(at);
  return on !== null && (changed > on || (changed === on && last.status === "closed" && !isReady(last))) ? held.length + 1 : null;
};
/** The review that is planned and not held yet, or none. */
const waiting = (f: Facts, q: Quote): Meeting | undefined => { const last = reviewsOf(f, q).at(-1); return last?.status === "planned" || last?.status === "open" ? last : undefined; };

/** Whether a risk names one record among the ones it concerns, by its route or its file. */
const isAbout = (r: Risk, route: string): boolean => (r.related ?? []).some((x) => x.replace(/\.json$/, "") === route);
type Part = Pick<Meeting["agenda"][number], "id" | "title" | "owner">;
/** Who reads which part: what was asked, each open risk that names this sale or quote, and each duty that applies. */
const partsOf = (f: Facts, q: Quote): readonly Part[] => {
  const sale = saleOf(sales(f), q);
  return [
    ...(sale ? [{ id: "what-was-asked", title: "What the customer asked for", owner: sale.owner }] : []),
    ...all(f, Risk).filter((r) => r.status !== "closed" && (isAbout(r, `${placeOf(Quote)}/${q.id}`) || (q.opportunity !== undefined && isAbout(r, `${placeOf(Opportunity)}/${q.opportunity}`)))).map((r) => ({ id: `risk-${r.id}`, title: `What could go wrong: ${r.title}`, owner: r.owner })),
    ...all(f, Obligation).filter((o) => o.status !== "not-applicable").map((o) => ({ id: `duty-${o.id}`, title: `A duty it brings: ${o.title}`, owner: o.owner })),
  ];
};

/** Two working days on, at nine, or one when the quote is of no use by then. Null when one is too late as well: a time today may have passed. */
const daysAhead = (today: string, n: number): string => {
  const at = new Date(`${today}T09:00:00Z`);
  for (let left = n; left > 0;) { at.setUTCDate(at.getUTCDate() + 1); if (at.getUTCDay() % 6 !== 0) left--; }
  return at.toISOString().replace(".000Z", "Z");
};
const dateFor = (f: Facts, q: Quote): string | null => {
  const end = lastMoment(q, saleOf(sales(f), q));
  return [2, 1].map((n) => daysAhead(f.today, n)).find((at) => end === undefined || Date.parse(at) < Date.parse(end)) ?? null;
};

type Plan = Pick<Meeting, "attendees" | "agenda"> & { readonly scheduled_for: string };
/** The plan for a review as the records stand, or null when nobody but the owner of the sale, who counts as its writer, could read it, or no day is left. */
const planFor = (f: Facts, q: Quote): Plan | null => {
  const parts = partsOf(f, q), day = dateFor(f, q), writers = [saleOf(sales(f), q)?.owner, AGENT.id], readers = [...new Set(parts.map((p) => p.owner).filter(text))];
  if (day === null || readers.every((r) => writers.includes(r))) return null;
  return { attendees: readers.map((id) => ({ id, kind: id.endsWith("-agent") ? "agent" : "person" })), scheduled_for: day, agenda: parts.map((p) => ({ ...p, status: "pending" })) };
};
/** The plan a review that was not held should have now. Whoever is invited may have moved the day, so it stays while the quote is still of use then. */
const replanned = (f: Facts, q: Quote, m: Meeting): Plan | null => {
  const plan = planFor(f, q), end = lastMoment(q, saleOf(sales(f), q)), stays = m.scheduled_for !== undefined && (end === undefined || Date.parse(m.scheduled_for) < Date.parse(end));
  return plan && stays ? { ...plan, scheduled_for: String(m.scheduled_for) } : plan;
};
const isUpToDate = (f: Facts, q: Quote, m: Meeting): boolean => { const plan = replanned(f, q, m); return plan === null || PLAN.every((k) => JSON.stringify(plan[k]) === JSON.stringify(m[k])); };

/** The review with a new plan over it, in the shape it is written. */
const write = (m: Meeting, plan: Plan): Rec => ({ id: m.id, value: JSON.parse(JSON.stringify({ ...m, ...plan })) as Rec["value"] });
const newReview = (q: Quote, n: number, plan: Plan): Rec => write({
  id: reviewId(q, n), title: `Review ${n > 1 ? `${n} ` : ""}of quote ${q.id}`, goal: goalOf(q), outcome_expected: [`A verdict: ${READY.toLowerCase()}, or ${FIX.toLowerCase()}`], called_by: AGENT.id, attendees: [], agenda: [], status: "planned",
}, plan);

const summaryOf = (r: Rec, f: Facts): string => {
  const m = r.value as unknown as Meeting, q = toReview(f).find((x) => waiting(f, x)?.id === m.id);
  return `${m.title}, planned for ${m.scheduled_for}. ${m.agenda.map((a) => `${a.title} (${a.id}), read by ${a.owner ?? "nobody yet"}`).join(". ")}.${q?.total ? ` The quote comes to ${q.total.value} ${q.total.currency}: ${q.lines.map((l) => l.description).join(", ")}.` : ""}`;
};
/** Why what a person says of the review cannot be kept, or null. */
const unclear = (r: Rec): string | null => {
  const m = r.value as unknown as Meeting, stranger = m.minutes?.find((n) => !m.attendees.some((a) => a.id === n.by)), stray = m.minutes?.find((n) => !m.agenda.some((a) => a.id === n.item));
  if (m.opened_at !== undefined && m.closed_at !== undefined && Date.parse(m.closed_at) < Date.parse(m.opened_at)) return "it ended before it began";
  if (stranger) return `${stranger.by} says something in the minutes and was not in the review: ${m.attendees.map((a) => a.id).join(", ")}`;
  if (stray) return `the finding "${stray.text}" is about no part of the agenda: ${m.agenda.map((a) => a.id).join(", ")}`;
  if (m.outcome && ![READY, FIX].some((v) => m.outcome?.summary.startsWith(v))) return `the summary has to open with the verdict, "${READY}" or "${FIX}"`;
  return m.outcome?.summary.startsWith(FIX) && !text(m.outcome.follow_up) ? "it says to fix the quote, and follow_up does not say who fixes what" : null;
};

export const reviewTheQuote = activity({
  title: "Manage internal reviews",
  entry: { says: "a quote of ours that has not gone out has a total and a price on every line, which whoever prices the work is asked for, and its sale (opportunity) is not lost", reads: [placeOf(Quote)], holds: (f) => toReview(f).length > 0 },
  exit: ofOwn("3.5.3", {
    says: "each finished quote that somebody else can read was reviewed as it stands",
    reads: [Quote, Opportunity, Risk, Obligation, Meeting].map(placeOf),
    check: (f) => {
      const alone = toReview(f).filter((q) => owed(f, q) !== null && planFor(f, q) === null).map((q) => q.id), unpriced = drafts(f).filter((q) => !isPriced(q)).map((q) => q.id);
      const calledOff = toReview(f).filter((q) => owed(f, q) === null && reviewsOf(f, q).at(-1)?.status === "abandoned").map((q) => q.id);
      return verdict(toReview(f).filter((q) => waiting(f, q) !== undefined || (owed(f, q) !== null && planFor(f, q) !== null)).map((q) => `the review of quote ${q.id} has not been held`), "each finished quote is reviewed",
        [calledOff.length ? `${calledOff.join(", ")} goes unreviewed, because its review was called off` : null, alone.length ? `${alone.join(", ")} goes unreviewed, because nobody but the owner of the sale could read it in time` : null, unpriced.length ? `${unpriced.join(", ")} waits for whoever prices the work, because its price is not whole` : null]);
    },
  }, own(Meeting, IDS.ids)),
  tasks: {
    [T.plan]: task.code.compute({
      title: "Plan the review a quote is owed", act: create(Meeting, "id", IDS), reads: [Quote], mayRead: [Opportunity, Risk, Obligation, own(Meeting, IDS.ids)],
      compute: (f) => toReview(f).flatMap((q) => { const n = owed(f, q), plan = n === null ? null : planFor(f, q); return n === null || plan === null ? [] : [newReview(q, n, plan)]; }),
    }),
    [T.replan]: task.code.compute({
      title: "Bring the plan of a review not held yet up to date", act: modify(Meeting, PLAN, IDS), reads: [Quote, own(Meeting, IDS.ids)], mayRead: [Opportunity, Risk, Obligation],
      compute: (f) => toReview(f).flatMap((q) => { const m = waiting(f, q), plan = m && !isUpToDate(f, q, m) ? replanned(f, q, m) : null; return m && plan ? [write(m, plan)] : []; }),
    }),
    // A review whose plan went out of date while the question stood is planned again first, so nobody answers for the old one.
    [T.held]: task.person({
      title: "Say what the review found", act: modify(Meeting, ["opened_at", "closed_at", "minutes", "outcome", "status", "agenda"], IDS), reads: [], mayRead: [Quote, Opportunity, Risk, Obligation],
      asks: prompts.held, fill: ["opened_at", "closed_at", "minutes", "outcome"], shows: summaryOf, refuses: unclear,
      only: (r, f) => toReview(f).some((q) => { const m = waiting(f, q); return m?.id === r.id && isUpToDate(f, q, m); }),
      confirm: (r) => ({ status: "closed", agenda: (r.value as unknown as Meeting).agenda.map((a) => ({ ...a, status: "done" })) }),
    }),
  },
});
