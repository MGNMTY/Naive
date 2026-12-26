// 3.5.3.12 "Manage internal approvals": completes the question 3.5.3.10 started, of whether a quote may go out, and puts it to
// whoever decides. A person approves every quote. One nobody reviewed goes to them too, marked as not reviewed.
import { modify, own, placeOf } from "../../../../../engine/program/acts.ts";
import { activity, ofOwn, task, type Brief, type Facts, type Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Meeting } from "../../../../../records/types/meeting.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Quote } from "../../../../../records/types/quote.record.ts";
import { citedIn, wrongReasons } from "../../../reasons-and-choices.ts";
import { all, fileOf, refusedIn, verdict } from "../../../what-a-run-reads.ts";
import { dayOf, isOurDraft, isReady, ISSUE, lastMoment, notLost, reviewsOf, saleOf, shown, text } from "../what-a-bid-rests-on.ts";

export const prompts = {
  reasons: { id: "sayWhatTheApproverTakesOn", text: `A person will decide whether this quote may go to the customer. Read the quote's terms, the sale, the duties and the review, and write the reasons that person needs, in this order.
One of kind against for each departure from our standard price or terms, saying what it is. Say what our standard is only when a record shown says so. After it, one of kind for with the case for that departure, when the sale gives one, such as how the buyer always pays.
One of kind context for each duty this work brings, saying what has to be done and under which rule. When a duty has overdue_since, add that its day was then, written as the record writes it, and that nobody has marked it met. Leave out a duty that has nothing to do with this work.
One for the review. When it is a verdict, write it as kind for, with the day of its closed_at, written as the record writes it, and cite its file at outcome.summary. When it was called off, write as kind context that it was called off without a verdict, and cite its file at status. When review is null, write as kind context that nothing on record says that anybody reviewed this quote, and cite the quote.
Each reason is one plain sentence that a person understands without opening a record. In citations, name the file of each record it rests on as ref, and the field as locator. Do not say whether to send the quote.
When stands shows reasons that are there already, every one still holds and none is missing, answer with an empty array. Otherwise write all of them again, and keep what still holds word for word.` },
};

const IDS = { ids: [ISSUE] } as const, REVIEWS = own(Meeting, ["quote-review"]), T = { reasons: "3.5.3.12.N1", who: "3.5.3.12.N2" } as const;
/** The class of decision that sends something outside in the name of the business (governance/decision-rights.json), and who decides when no class is written. */
const OUTSIDE = "public-commitment", FOUNDER = "founder";

type Case = { readonly d: DecisionRecord; readonly q: Quote; readonly sale: Opportunity | undefined; readonly review: Meeting | undefined };
/** The questions a person has neither answered nor put off, each on a quote that could go out and says its terms. One that has its reasons and is deferred was put off by a person. */
const unanswered = (f: Facts): readonly Case[] => all(f, Quote).filter((q) => isOurDraft(q) && text(q.terms)).flatMap((q) => {
  const sale = saleOf(all(f, Opportunity), q), review = reviewsOf(f, q).at(-1);
  return sale && !notLost(sale) ? [] : all(f, DecisionRecord).filter((d) => d.id === `${ISSUE}-${q.id}` && (d.status === "open" || (d.status === "deferred" && !d.reasons?.length))).map((d) => ({ d, q, sale, review }));
});
/** The approver is asked with the reviewers' yes in hand, or told that there is none to wait for: nobody reviewed the quote, or the review was called off. */
const isReviewed = ({ review }: Case): boolean => !review || review.status === "abandoned" || isReady(review);
const toApprove = (f: Facts): readonly Case[] => unanswered(f).filter(isReviewed);

const duties = (f: Facts): readonly Obligation[] => all(f, Obligation).filter((o) => o.status !== "not-applicable");
const dutyAt = (o: Obligation): string => fileOf(Obligation, o.id), isOverdue = (o: Obligation, today: string): boolean => o.due_date < today && o.status !== "met";
const inputsOf = (f: Facts, { d, q, sale, review }: Case) => ({
  quote: shown(fileOf(Quote, q.id), q, "terms", "valid_until"),
  sale: sale ? shown(fileOf(Opportunity, sale.id), sale, "qualification") : null,
  duties: duties(f).map((o) => ({ ...shown(dutyAt(o), o, "title", "basis", "status", "due_date"), ...(isOverdue(o, f.today) ? { overdue_since: o.due_date } : {}) })),
  review: review ? { file: fileOf(Meeting, review.id), status: review.status, closed_at: review.closed_at ?? null, outcome: review.outcome ? { summary: review.outcome.summary } : null } : null,
  stands: d.reasons ?? null,
});

/** What is wrong with a draft of the reasons, or null. What the approver is told of the review is never left out. */
const poorReasons = (r: Rec, f: Facts): string | null => {
  const c = toApprove(f).find((x) => x.d.id === r.id), reasons = (r.value as DecisionRecord).reasons ?? [];
  if (!c) return `${r.id} is no question that waits for its reasons`;
  const quoteAt = fileOf(Quote, c.q.id), reviewAt = c.review ? fileOf(Meeting, c.review.id) : null;
  const bad = wrongReasons(reasons, [quoteAt, ...(c.sale ? [fileOf(Opportunity, c.sale.id)] : []), ...duties(f).map(dutyAt), ...(reviewAt === null ? [] : [reviewAt])]);
  if (bad !== null) return bad;
  const late = duties(f).find((o) => isOverdue(o, f.today) && reasons.some((x) => citedIn([x]).includes(dutyAt(o)) && !x.claim.includes(o.due_date)));
  if (late) return `it does not say that ${late.title} was due on ${late.due_date}`;
  if (reviewAt === null) return reasons.some((x) => x.kind === "context" && citedIn([x]).every((at) => at === quoteAt)) ? null : "it does not say, as context that cites the quote, that nobody reviewed it";
  const told = reasons.filter((x) => citedIn([x]).includes(reviewAt)), day = c.review && isReady(c.review) && c.review.closed_at !== undefined ? dayOf(c.review.closed_at) : null;
  if (!told.length) return `it does not say what became of the review in ${reviewAt}`;
  return day === null || told.some((x) => x.claim.includes(day)) ? null : `it does not say that the review was held on ${day}`;
};

/** Who decides, by which class, and by when: the role the class for sending something outside belongs to, or the founder. */
const settled = (f: Facts, c: Case): Partial<Pick<DecisionRecord, "class" | "due">> & Pick<DecisionRecord, "assigned_to"> => {
  const right = all(f, DecisionRights)[0]?.classes.find((k) => k.id === OUTSIDE), due = lastMoment(c.q, c.sale);
  return { ...(right ? { class: right.id } : {}), assigned_to: right?.owner ?? FOUNDER, ...(due === undefined ? {} : { due }) };
};

export const putToWhoeverDecides = activity({
  title: "Manage internal approvals",
  entry: ofOwn("3.5.3", {
    says: "a question of whether a quote may go out (a decision record) that nobody has answered or put off, on a quote of ours that says its terms, which whoever wrote it is asked for, on a sale (opportunity) that is not lost, and no review (a meeting) that is still to be held or says to fix the quote first",
    reads: [DecisionRecord, Quote, Opportunity, Meeting].map(placeOf), holds: (f) => toApprove(f).length > 0,
  }, own(DecisionRecord, IDS.ids), REVIEWS),
  exit: ofOwn("3.5.3", {
    says: "each question of whether a quote may go out has its reasons and is put to whoever decides",
    reads: [DecisionRecord, Quote, Opportunity, Meeting].map(placeOf),
    check: (f) => {
      const waits = unanswered(f).filter((c) => !isReviewed(c)).map((c) => c.q.id), bare = toApprove(f).filter((c) => !c.review).map((c) => c.q.id);
      return verdict([...refusedIn(f, T.reasons), ...toApprove(f).filter(({ d }) => d.status !== "open" || !d.reasons?.length || !text(d.assigned_to)).map(({ d }) => `${d.id} is put to nobody yet`)], "each quote that is ready is put to whoever decides",
        [waits.length ? `${waits.join(", ")} waits for the reviewers' yes` : null, bare.length ? `${bare.join(", ")} goes to the approver marked as not reviewed` : null]);
    },
  }, own(DecisionRecord, IDS.ids), REVIEWS),
  tasks: {
    // One write gives the reasons, who decides and by when, and opens the question, so nobody is asked before it is whole.
    [T.reasons]: task.worker.generate({
      title: "Write the reasons and put the question to whoever decides", act: modify(DecisionRecord, ["reasons", "class", "assigned_to", "due", "status"], IDS), reads: [Quote], mayRead: [Opportunity, Obligation, DecisionRights, Meeting],
      fills: ["id", "reasons"], prompt: prompts.reasons, refuse: poorReasons,
      each: (f): readonly Brief[] => toApprove(f).map((c) => ({ about: c.d.id, inputs: inputsOf(f, c), fixed: { ...settled(f, c), status: "open" } })),
    }),
    [T.who]: task.code.compute({
      title: "Bring who decides and by when up to date", act: modify(DecisionRecord, ["class", "assigned_to", "due"], IDS), reads: [own(DecisionRecord, IDS.ids), Quote], mayRead: [Opportunity, DecisionRights, REVIEWS],
      compute: (f) => toApprove(f).filter(({ d }) => d.status === "open").map((c) => { const { class: _class, assigned_to: _who, due: _due, ...rest } = c.d; return { id: c.d.id, value: { ...rest, ...settled(f, c) } }; }),
    }),
  },
});
