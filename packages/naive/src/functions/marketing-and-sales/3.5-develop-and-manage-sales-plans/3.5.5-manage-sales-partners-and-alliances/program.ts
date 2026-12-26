// marketing-and-sales 3.5.5 "Manage sales partners and alliances". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_5 } from "./element.ts";
import { allowed, choice, notAllowed, notSent, privateNames, sends, toSend } from "./3.5.5.2-provide-marketing-materials-to-sales-partners-alliances/pieces-a-partner-may-have.ts";
import { review } from "./3.5.5.3-evaluate-partner-alliance-results/what-to-change-for-a-partner.ts";
import { activePartners } from "./active-partners.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { notShown } from "../words-the-records-hold.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { PublicAssets } from "../../../../records/types/public-assets.record.ts";
import { PublishTerms } from "../../../../records/types/publish-terms.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";

/** What every task of 3.5.5.3 is told about reviewing a partner. */
const REVIEWING = [
  "An option is something the business could do until the next review, such as more training, another target or no change.",
  "Never offer to keep, widen, narrow or leave the partnership: another activity asks that once, before it renews.",
  "A target is one only when it stands in `signed_agreements`. When that list is empty nothing signed sets a target, and a reason that names no record says so.",
  "When `sales_it_brought` or `orders_from_those_sales` is empty, a reason that names no record says that nothing of that kind is credited to the partner.",
  "`orders_nobody_can_credit` holds orders whose sale does not say which partner brought it. Count none of them for or against this partner.",
  "Never write a total, a share or an average. A number you give stands in a record you were shown.",
].join(" ");
/** What a drafted option and a drafted reason hold. */
const OPTION = "An option has an `id` (short, in small letters with hyphens), a `label` that says the option in one line, a `why` of one line, and `proposed_by` {\"kind\": \"agent\", \"id\": \"marketing-and-sales-agent\"}.";
const REASON = "A reason has a `claim` of one line, `kind` \"context\", and `citations`: each a `ref` from `a_reason_may_name` that the claim rests on, with the `locator` of the field it stands in when one field holds it. Write what speaks for and against the partner.";

export const prompts = {
  piecesFor: { id: "3.5.5.2.N1", text: "Somebody is to send one sales partner pieces for its own marketing. Write `about`: one line that says what the pieces are for. Draw it from `what_the_partnership_is_for` and from nothing else, name no piece, and do not say that anything was sent." },
  piecesSent: { id: "3.5.5.2.N2", text: "Have pieces gone to this partner? Read each one through first and look inside it for the names that must stay private. Then say who sent them and which pieces went, by their place in the register. If they went at another time, or another way than by email, put that right." },
  reviewAgain: { id: "3.5.5.3.N1", text: `The question what changes in how the business works with one sales partner is still open, and nobody has answered it. \`the_question_as_it_stands\` holds its options and reasons, drafted from the records as they were. Write \`candidates\` and \`reasons\` for the records as they are now: keep every option and every reason that still holds word for word, take out what no longer does, and add what is new. Give two or three options. ${REVIEWING} ${OPTION} ${REASON}` },
  proposeChange: { id: "3.5.5.3.N2", text: `A person has answered what changes in how the business works with one sales partner: \`the_answer_a_person_gave\` is the id of the option they took. It stays. Say in \`proposed\`, as {"answer": "<id>"}, which option fits the records as they are now best. When the answer they gave still fits, propose that same id. Prefer an option already in \`the_question_as_it_stands\`; only when none of them fits, add one new option to \`candidates\` and propose its id. ${REVIEWING} ${OPTION}` },
  reviewPartner: { id: "3.5.5.3.N3", text: `Draft what could change in how the business works with one sales partner until the next review, for a person to choose from. Write \`candidates\`, two or three options, and \`reasons\`. ${REVIEWING} ${OPTION} ${REASON}` },
} as const;

export const program = process(e3_5_5, {
  title: "Manage sales partners and alliances",
  // What a pass leaves undone here is a person's to do, so a second pass in the same run would only ask it again.
  maxTries: 1,
  activities: {
    "3.5.5.1": activity({
      title: "Provide sales and product/service training to sales partners/alliances",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.5.1.1": task.hole("Provide certification enablement training", "not written yet"),
        "3.5.5.1.2": task.hole("Manage certifications and skills", "not written yet"),
        "3.5.5.1.3": task.hole("Provide support to partners/alliances", "not written yet"),
      },
    }),
    "3.5.5.2": activity({
      title: "Provide marketing materials to sales partners/alliances",
      entry: needs("a partner is active, somebody keeps the names that must stay private, and a piece may go", [Partner, PublicAssets, PublishTerms], (f) => activePartners(f).length > 0 && allowed(f).length > 0),
      exit: nothingWrong("every partner there is a piece for has been sent what a person picked", [Partner, PublicAssets, PublishTerms, Interaction], notSent),
      tasks: {
        "3.5.5.2.N1": task.worker.generate({ title: "Open a note for each partner, with what the pieces are for", reads: [Partner, PublicAssets, PublishTerms], mayRead: [Interaction], act: sends.opens, fills: ["about"], each: toSend, refuse: (r, f) => typeof r.value["about"] === "string" && r.value["about"].trim() ? notShown(r.value["about"], [toSend(f).find((b) => b.about === r.id)?.inputs]) : "it does not say what the pieces are for", prompt: prompts.piecesFor }),
        "3.5.5.2.N2": task.person({ title: "Say which pieces went to the partner", reads: [Interaction, PublicAssets, PublishTerms], act: sends.tells(["by", "materials", "happened_at", "kind"]), asks: prompts.piecesSent, fill: ["by", "materials"], mayFill: ["happened_at", "kind"], only: sends.waits, shows: choice, refuses: notAllowed, restsOn: (_r, f) => JSON.stringify([allowed(f), privateNames(f)]), confirm: {} }),
      },
    }),
    "3.5.5.3": activity({
      title: "Evaluate partner/alliance results",
      entry: needs("a partner is active", [Partner], (f) => activePartners(f).length > 0),
      exit: nothingWrong("the question what changes for each partner is asked, and what it says rests on the records there are", [Partner, DecisionRecord], (f) => review.wrong(f, ["3.5.5.3.N1", "3.5.5.3.N2", "3.5.5.3.N3"])),
      tasks: {
        "3.5.5.3.N1": task.worker.generate({ title: "Draft the open question again from the records as they are now", reads: [Partner, DecisionRecord], mayRead: [Contract, Opportunity, SalesOrder], ...review.again, prompt: prompts.reviewAgain }),
        "3.5.5.3.N2": task.worker.generate({ title: "Put what fits now beside an answer a person gave", reads: [Partner, DecisionRecord], mayRead: [Contract, Opportunity, SalesOrder], ...review.propose, prompt: prompts.proposeChange }),
        "3.5.5.3.N3": task.worker.generate({ title: "Ask what changes for each partner until the next review", reads: [Partner], mayRead: [Contract, Opportunity, SalesOrder, DecisionRecord], ...review.ask, prompt: prompts.reviewPartner }),
      },
    }),
    "3.5.5.4": activity({
      title: "Manage sales partner/alliance master data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer],
});
