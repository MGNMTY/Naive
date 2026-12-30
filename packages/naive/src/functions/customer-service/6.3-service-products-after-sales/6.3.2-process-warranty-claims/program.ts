// customer-service 6.3.2 "Process warranty claims". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e6_3_2 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { activity, asWhen, changed, process, reaches, task, type Facts } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../records/types/warranty-claim.record.ts";
import { answeredAt, isDueAt, opensAt } from "./claim-steps.ts";
import { newClaims, RECEIVE, RECEIVED, receivedShown, receivedWrong, unitsFound } from "./6.3.2.1-receive-warranty-claim/receive-claims.ts";
import { CHECK, checkSays, checkShown, checkWrong, MATCHES } from "./6.3.2.10-reconcile-warranty-transaction-disposition/check-claims.ts";
import { recordsItsSpending } from "./6.3.2.10-reconcile-warranty-transaction-disposition/records-its-spending.ts";
import { COVER, COVERED, coverShown, coverWrong } from "./6.3.2.2-validate-warranty-claim/check-cover.ts";
import { FINDING, findingShown, findingWrong, FOUND, isUnexamined, LOOKED, unitShown, unitsUnsaid, unitsWait, unitWrong } from "./6.3.2.3-investigate-warranty-issues/examine.ts";
import { ANSWERS, RESPONSIBLE, responsibleShown, responsibleWrong } from "./6.3.2.4-determine-responsible-party/responsible.ts";
import { MAY_COST, WORK, workShown } from "./6.3.2.5-manage-pre-authorizations/approve-work.ts";
import { decidedOnRecord, DONE, doneShown, doneWrong, WAS_DONE } from "./6.3.2.9-close-claim/close-claims.ts";
import { CLAIM_DECISION, opens, raises } from "../../activity-tasks.ts";
import { decisionLost, doneWhen, opensOn, requestLost } from "../open-work.ts";
import { claimsToDecide } from "./6.3.2.6-approve-or-reject-warranty-claim/decide-claims.ts";
import { answersThatWentOut, tellTheClaimant } from "./6.3.2.7-notify-originator-of-approve-reject-decision/tell-the-claimant.ts";
import { claimsToPay, nothingToPay } from "./6.3.2.8-authorize-payment/pay-claims.ts";

const toDecide = { says: "a claim under a warranty says why the product failed", needs: [SupportCase], due: claimsToDecide, lost: { type: DecisionRecord, gone: decisionLost(CLAIM_DECISION, claimsToDecide) } };
const toPay = { says: "an approved claim names an amount", needs: [DecisionRecord, SupportCase], due: claimsToPay, lost: { type: Request, gone: requestLost("6.3.2.8", claimsToPay) } };

const paying = opensOn(toPay);
/** Opens for a payment, and also when no claim is owed one, so that a repair does not leave the run waiting for an amount. */
const opensToPay = { ...paying, reads: [...paying.reads, placeOf(WarrantyClaim)], holds: (f: Facts) => paying.holds(f) || nothingToPay(f) };

export const program = process(e6_3_2, {
  title: "Process warranty claims",
  activities: {
    "6.3.2.1": activity({
      title: "Receive warranty claim",
      entry: opensAt(RECEIVE, (f) => newClaims(f).length > 0),
      exit: answeredAt(RECEIVE, { owed: (f) => [...newClaims(f), ...unitsFound(f)], reads: [ProductRegistration] }),
      tasks: {
        "6.3.2.1.N1": task.code.compute({ title: "Write down each claim a customer makes", act: create(WarrantyClaim), reads: [SupportCase], mayRead: [WarrantyClaim, ProductRegistration], compute: newClaims }),
        "6.3.2.1.N2": task.code.compute({ title: "Name the unit once it is registered", act: modify(WarrantyClaim, ["registration"]), reads: [WarrantyClaim, SupportCase], mayRead: [ProductRegistration, DecisionRecord], compute: unitsFound }),
        "6.3.2.1.N3": task.person({
          title: "Say what the customer reports", act: modify(WarrantyClaim, ["status", "failed_on", "asks_for", "failed_part", "proof", "registration"]), reads: [WarrantyClaim, SupportCase], mayRead: [ProductRegistration, DecisionRecord],
          asks: { id: "6.3.2.1-received", text: RECEIVED }, confirm: {}, fill: ["failed_on", "asks_for"], mayFill: ["failed_part", "proof", "registration"], only: isDueAt(RECEIVE), shows: receivedShown, refuses: receivedWrong,
        }),
      },
    }),
    "6.3.2.2": activity({
      title: "Validate warranty claim",
      entry: opensAt(COVER),
      exit: answeredAt(COVER),
      tasks: {
        "6.3.2.2.N1": task.person({
          title: "Say whether a warranty covers it", act: modify(WarrantyClaim, ["cover"]), reads: [WarrantyClaim], mayRead: [SupportCase, ProductRegistration, SalesOrder, DecisionRecord],
          asks: { id: "6.3.2.2-cover", text: COVERED }, confirm: () => ({}), fill: ["cover"], only: isDueAt(COVER), shows: coverShown, refuses: coverWrong,
        }),
      },
    }),
    "6.3.2.3": activity({
      title: "Investigate warranty issues",
      // A unit that came back opens it too. The guard does not list that type, because a type it lists and finds empty is asked for, and most claims send nothing back.
      entry: opensAt(FINDING, unitsWait),
      exit: answeredAt(FINDING, { reads: [ReturnAuthorisation, ReturnedItem], unsaid: unitsUnsaid }),
      tasks: {
        "6.3.2.3.1": task.hole("Define issue", "not written yet"),
        "6.3.2.3.2": task.hole("Schedule field service", "not written yet"),
        "6.3.2.3.3": task.hole("Request and receive defective part", "nothing asks for the part yet. Process 6.2.4 writes down a unit that arrives"),
        "6.3.2.3.4": task.person({
          title: "Say how each unit that came back was examined", act: modify(ReturnedItem, ["checks"]), reads: [ReturnedItem], mayRead: [ReturnAuthorisation, WarrantyClaim, SupportCase, DecisionRecord],
          asks: { id: "6.3.2.3-examined", text: LOOKED }, confirm: () => ({}), fill: ["checks"], only: isUnexamined, shows: unitShown, refuses: unitWrong,
        }),
        "6.3.2.3.5": task.person({
          title: "Say what the examination found", act: modify(WarrantyClaim, ["investigation"]), reads: [WarrantyClaim], mayRead: [SupportCase, ReturnAuthorisation, ReturnedItem, DecisionRecord],
          asks: { id: "6.3.2.3-found", text: FOUND }, confirm: () => ({}), fill: ["investigation"], only: isDueAt(FINDING), shows: findingShown, refuses: findingWrong,
        }),
      },
    }),
    "6.3.2.4": activity({
      title: "Determine responsible party",
      entry: opensAt(RESPONSIBLE),
      exit: answeredAt(RESPONSIBLE),
      tasks: {
        "6.3.2.4.N1": task.person({
          title: "Say who answers for the fault", act: modify(WarrantyClaim, ["responsible"]), reads: [WarrantyClaim], mayRead: [SupportCase, Supplier, DecisionRecord],
          asks: { id: "6.3.2.4-responsible", text: ANSWERS }, confirm: {}, fill: ["responsible"], only: isDueAt(RESPONSIBLE), shows: responsibleShown, refuses: responsibleWrong,
        }),
      },
    }),
    "6.3.2.5": activity({
      title: "Manage pre-authorizations",
      entry: opensAt(WORK),
      exit: answeredAt(WORK),
      tasks: {
        "6.3.2.5.N1": task.person({
          title: "Agree how much the work may cost", act: modify(WarrantyClaim, ["approved_up_to", "remedy"]), reads: [WarrantyClaim], mayRead: [SupportCase, DecisionRecord],
          asks: { id: "6.3.2.5-may-cost", text: MAY_COST }, confirm: {}, fill: ["approved_up_to"], mayFill: ["remedy"], only: isDueAt(WORK), shows: workShown,
        }),
      },
    }),
    "6.3.2.6": activity({
      title: "Approve or reject warranty claim",
      entry: opensOn(toDecide),
      exit: doneWhen("each claim that says why the product failed has its question", DecisionRecord, [SupportCase], claimsToDecide),
      tasks: opens("6.3.2.6", { named: CLAIM_DECISION, title: "Ask whether the claim is covered", reads: [SupportCase], mayRead: [SalesOrder], due: claimsToDecide, gone: toDecide.lost.gone }),
    }),
    "6.3.2.7": activity({
      title: "Notify originator of approve/reject decision",
      // The guard does not list the letter's type. A run asks a person for a type its guard lists and finds empty, and it would stand on that question while new claims wait.
      entry: opensOn({ says: "the answer to a claim has gone out", needs: [DecisionRecord, SupportCase], due: answersThatWentOut }),
      exit: doneWhen("each answer that went out is kept", Interaction, [Artifact, DecisionRecord, SupportCase], answersThatWentOut),
      tasks: { "6.3.2.7.N1": tellTheClaimant },
    }),
    "6.3.2.8": activity({
      title: "Authorize payment",
      entry: opensToPay,
      exit: doneWhen("each approved claim that names an amount has its payment asked for", Request, [DecisionRecord, SupportCase], claimsToPay),
      tasks: raises("6.3.2.8", { title: "Ask for the payment of an approved claim", reads: [DecisionRecord, SupportCase], due: claimsToPay, gone: toPay.lost.gone }),
    }),
    "6.3.2.9": activity({
      title: "Close claim",
      entry: opensAt(DONE, (f) => decidedOnRecord(f).length > 0),
      exit: answeredAt(DONE, { owed: decidedOnRecord }),
      tasks: {
        "6.3.2.9.N1": task.code.compute({ title: "Write down what was decided, and that a rejected claim is refused", act: modify(WarrantyClaim, ["decision", "done"]), reads: [WarrantyClaim, DecisionRecord], mayRead: [SupportCase], compute: decidedOnRecord }),
        "6.3.2.9.N2": task.person({
          title: "Say what was done about an approved claim", act: modify(WarrantyClaim, ["done", "cost"]), reads: [WarrantyClaim, DecisionRecord], mayRead: [SupportCase],
          asks: { id: "6.3.2.9-done", text: WAS_DONE }, confirm: {}, fill: ["done"], mayFill: ["cost"], only: isDueAt(DONE), shows: doneShown, refuses: doneWrong,
        }),
      },
    }),
    "6.3.2.10": activity({
      title: "Reconcile warranty transaction disposition",
      entry: opensAt(CHECK),
      exit: answeredAt(CHECK),
      when: [asWhen(recordsItsSpending)],
      tasks: {
        "6.3.2.10.N1": task.person({
          title: "Say whether a claim matches its records", act: modify(WarrantyClaim, ["checked", "status"]), reads: [WarrantyClaim], mayRead: [SupportCase, DecisionRecord],
          asks: { id: "6.3.2.10-matches", text: MATCHES }, confirm: checkSays, mayFill: ["checked"], only: isDueAt(CHECK), shows: checkShown, refuses: checkWrong,
        }),
      },
    }),
  },
  triggers: [
    { kind: "request" },
    reaches(SupportCase, "created", { reason: ["warranty"] }),
    changed(SupportCase, ["reason", "summary", "root_cause", "product", "order", "customer", "channel", "reply_channel", "refund"]),
    changed(SalesOrder, ["issue_date", "customer", "status"]),
    changed(DecisionRecord, ["status", "answer"]),
    { kind: "record-state", type: Artifact, state: "created" }, changed(Artifact, ["published"]),
    changed(WarrantyClaim, ["status", "failed_on", "asks_for", "failed_part", "cover", "investigation", "responsible", "approved_up_to", "done", "cost"]),
    { kind: "record-state", type: ProductRegistration, state: "created" }, changed(ProductRegistration, ["status", "customer", "product", "order"]),
    changed(ReturnAuthorisation, ["case"]), changed(ReturnedItem, ["received_on"]),
    // Somebody who says that a thing has not happened yet is asked again a week later, also when no record changed.
    { kind: "schedule", every: "weekly" },
  ],
});
