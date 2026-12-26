// marketing-and-sales 3.5.2 "Manage customers and accounts". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_2 } from "./element.ts";
import { keyCustomers, toChooseBetween } from "./3.5.2.1-select-key-customers-accounts/who-gets-the-closest-care.ts";
import { reviewed, reviews, toReview } from "./3.5.2.3-manage-sales-key-account-plan/what-a-review-is-for.ts";
import { contacts, kept, toContact } from "./3.5.2.4-manage-customer-relationships/why-we-get-in-touch.ts";
import { untellable } from "../an-exchange-a-person-tells.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { notShown } from "../words-the-records-hold.ts";
import { activity, process, task, unchecked, unwritten, type Brief, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";

/** What every task of 3.5.2.1 is told about choosing customers. */
const CARE = [
  "Every option names the customers that get the closest care, and only customers listed in `customers`.",
  "Judge by what each customer ordered and by nothing else: no measure of a customer is on record, so quote none and guess none.",
  "Never write a total, a share or an average. A number you give stands in an order you were shown.",
].join(" ");
/** What a drafted option and a drafted reason hold. */
const OPTION = "An option has an `id` (short, in small letters with hyphens), a `label` that says the option in one line, a `why` of one line, and `proposed_by` {\"kind\": \"agent\", \"id\": \"marketing-and-sales-agent\"}.";
const REASON = "A reason has a `claim` of one line that says what the orders show, `kind` \"context\", and `citations`: each a `ref` from `a_reason_may_name` that the claim rests on, with the `locator` of the field it stands in when one field holds it.";
/** What a note that is opened for a person is held to. */
const NOTE = "Rest every word on what you were shown. Leave out what it does not say, and name no person, no day and no number that is not in it. An empty list means there is nothing of that kind on record. Never say that anything was said, agreed or promised: nobody has spoken yet.";

export const prompts = {
  chooseAgain: { id: "3.5.2.1.N1", text: `The question which customers get the closest care this year is still open, and nobody has answered it. \`the_question_as_it_stands\` holds its options and reasons, drafted from the orders as they were. Write \`candidates\` and \`reasons\` for the orders as they are now: keep every option and every reason that still holds word for word, take out what no longer does, and add what is new. Give two or three options. ${CARE} ${OPTION} ${REASON}` },
  proposeChoice: { id: "3.5.2.1.N2", text: `A person has answered which customers get the closest care this year: \`the_answer_a_person_gave\` is the id of the option they took. It stays. Say in \`proposed\`, as {"answer": "<id>"}, which option fits the orders as they are now best. When the answer they gave still fits, propose that same id. Prefer an option already in \`the_question_as_it_stands\`; only when none of them fits, add one new option to \`candidates\` and propose its id. ${CARE} ${OPTION}` },
  choose: { id: "3.5.2.1.N3", text: `Draft which customers should get the closest care this year, for a person to choose from. Write \`candidates\`, two or three options, and \`reasons\`. ${CARE} ${OPTION} ${REASON}` },
  reviewFor: { id: "3.5.2.3.N1", text: `A review of how things stand is to be held with one customer. Write \`objective\`: one or two sentences that say what the business wants from it. Draw it from the work under way, the problems still open and the sales in view. When a piece of work has no day it is due, settling that day is one of the things wanted. When nothing is open, the aim is to hear how the customer is doing with what they bought. ${NOTE}` },
  reviewHeld: { id: "3.5.2.3.N2", text: "Has this review been held? Say who held it and what was said and agreed, in the customer's own words where there are any. Say as well who else came from each side, what has changed for the customer, and what was promised, each promise with who does it and by which day. If it was held at another time, or was a call or a visit, put that right. Name people by reference, with no email address and no phone number." },
  contactFor: { id: "3.5.2.4.N1", text: `Somebody is to get in touch with one customer to look after the relationship. Write \`about\`, one line that says what the contact is about, and \`objective\`, one or two sentences that say why the business gets in touch now. Draw both from the work done for them and the problems they had, and from what they bought when there is neither. Name the day a piece of work ends only when it has one. ${NOTE}` },
  contactMade: { id: "3.5.2.4.N2", text: "Has somebody been in touch with this customer? Say who it was and what was said, in the customer's own words where there are any. Say as well what was promised, each promise with who does it and by which day. If it took place at another time, or was a visit, an email or another exchange, put that right. Name people by reference, with no email address and no phone number." },
} as const;

/** Why a drafted note goes back: it leaves a line out, or says something the records do not. */
const refuseNote = (each: (_f: Facts) => readonly Brief[], fields: readonly string[]) => (r: Rec, f: Facts): string | null => {
  const brief = each(f).find((b) => b.about === r.id);
  return brief ? fields.map((x) => { const v = r.value[x]; return typeof v !== "string" || !v.trim() ? `it does not say ${x}` : notShown(v, [brief.inputs, brief.fixed]); }).find((x) => x !== null) ?? null : `${r.id} is not a note that is due`;
};
/** What the person who tells about an exchange reads first. */
const ofNote = (r: Rec): string => `with ${String(r.value["customer"])}. ${String(r.value["objective"])}`;

export const program = process(e3_5_2, {
  title: "Manage customers and accounts",
  // What a pass leaves undone here is a person's to do, so a second pass in the same run would only ask it again.
  maxTries: 1,
  activities: {
    "3.5.2.1": activity({
      title: "Select key customers/accounts",
      entry: needs("two customers or more have placed an order", [SalesOrder], (f) => toChooseBetween(f).length > 0),
      exit: nothingWrong("the question which customers get the closest care is asked, and what it says rests on the orders there are", [SalesOrder, DecisionRecord], (f) => keyCustomers.wrong(f, ["3.5.2.1.N1", "3.5.2.1.N2", "3.5.2.1.N3"])),
      tasks: {
        "3.5.2.1.N1": task.worker.generate({ title: "Draft the open question again from the orders as they are now", reads: [SalesOrder, DecisionRecord], ...keyCustomers.again, prompt: prompts.chooseAgain }),
        "3.5.2.1.N2": task.worker.generate({ title: "Put what fits now beside an answer a person gave", reads: [SalesOrder, DecisionRecord], ...keyCustomers.propose, prompt: prompts.proposeChoice }),
        "3.5.2.1.N3": task.worker.generate({ title: "Ask which customers get the closest care this year", reads: [SalesOrder], mayRead: [DecisionRecord], ...keyCustomers.ask, prompt: prompts.choose }),
      },
    }),
    "3.5.2.2": activity({
      title: "Develop sales/key account plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.2.3": activity({
      title: "Manage sales/key account plan",
      entry: needs("a customer is named on an order", [SalesOrder], (f) => reviewed(f).length > 0),
      exit: nothingWrong("every customer has a review a person has told about", [SalesOrder, Interaction], (f) => reviewed(f).flatMap((c) => reviews.unfinished(f, c) ?? [])),
      tasks: {
        "3.5.2.3.N1": task.worker.generate({ title: "Open a note for each review, with what we want from it", reads: [SalesOrder], mayRead: [ServiceEngagement, SupportCase, Opportunity, Interaction], act: reviews.opens, fills: ["objective"], each: toReview, refuse: refuseNote(toReview, ["objective"]), prompt: prompts.reviewFor }),
        "3.5.2.3.N2": task.person({ title: "Say how the review went", reads: [Interaction], act: reviews.tells(["by", "attendees", "observations", "outcome", "follow_up", "happened_at", "kind"]), asks: prompts.reviewHeld, fill: ["by", "outcome"], mayFill: ["attendees", "observations", "follow_up", "happened_at", "kind"], only: reviews.waits, refuses: untellable, shows: ofNote, confirm: {} }),
      },
    }),
    "3.5.2.4": activity({
      title: "Manage customer relationships",
      entry: needs("a customer is named on an order", [SalesOrder], (f) => kept(f).length > 0),
      exit: nothingWrong("every customer has a contact a person has told about", [SalesOrder, Interaction], (f) => kept(f).flatMap((c) => contacts.unfinished(f, c) ?? [])),
      tasks: {
        "3.5.2.4.N1": task.worker.generate({ title: "Open a note for each contact, with why we get in touch", reads: [SalesOrder], mayRead: [ServiceEngagement, SupportCase, Interaction], act: contacts.opens, fills: ["about", "objective"], each: toContact, refuse: refuseNote(toContact, ["about", "objective"]), prompt: prompts.contactFor }),
        "3.5.2.4.N2": task.person({ title: "Say how the contact went", reads: [Interaction], act: contacts.tells(["by", "outcome", "follow_up", "happened_at", "kind"]), asks: prompts.contactMade, fill: ["by", "outcome"], mayFill: ["follow_up", "happened_at", "kind"], only: contacts.waits, refuses: untellable, shows: ofNote, confirm: {} }),
      },
    }),
    "3.5.2.5": activity({
      title: "Manage customer master data",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.2.5.1": task.hole("Collect and merge internal and third-party customer information", "not written yet"),
        "3.5.2.5.2": task.hole("De-duplicate customer data", "not written yet"),
      },
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, Handoff, Opportunity],
});
