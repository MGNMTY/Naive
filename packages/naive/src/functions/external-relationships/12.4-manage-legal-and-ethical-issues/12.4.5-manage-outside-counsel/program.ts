// external-relationships 12.4.5 "Manage outside counsel". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source, and the generator never writes it again.
//
// It runs once for each legal matter, so a lawyer who never answers in one matter holds up no other. A matter that has
// ended still gets runs, because a law firm sends its last bill after the matter is closed.

import { e12_4_5 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, both, changed, has, met, process, task } from "../../../../engine/program/program.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { CounselWork } from "../../../../records/types/counsel-work.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { InterestDeclaration } from "../../../../records/types/interest-declaration.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { LegalMatter } from "../../../../records/types/legal-matter.record.ts";
import { MatterBudget } from "../../../../records/types/matter-budget.record.ts";
import { agreeMatter, assessed, startMatter } from "./12.4.5.1-assess-problem-and-determine-work-requirements/assess-problem.ts";
import { askAgreement, engaged, correctAgreement, findFirm, proposeCounsel, updateChoice } from "./12.4.5.2-engage-retain-outside-counsel-if-necessary/engage-counsel.ts";
import { acceptBudget, askRoom, budgeted, correctRoom } from "./12.4.5.3-receive-strategy-budget/matter-budgets.ts";
import { askDates, askWork, changeWork, checkWork, correctDates, putChoice, received, updateWorkChoice } from "./12.4.5.4-receive-work-product-and-manage-monitor-case-and-work-performed/counsel-work.ts";
import { askPayment, proposePayment, settled, correctPayment, updatePayment } from "./12.4.5.5-process-payment-for-legal-services/legal-bills.ts";
import { tracked } from "./12.4.5.6-track-legal-activity-performance/legal-performance.ts";

export const program = process(e12_4_5, {
  title: "Manage outside counsel",
  subject: LegalMatter,
  evenEnded: true,
  activities: {
    "12.4.5.1": activity({
      title: "Assess problem and determine work requirements",
      entry: has(placeOf(LegalMatter)),
      exit: assessed,
      tasks: { "12.4.5.1.N1": startMatter, "12.4.5.1.N2": agreeMatter },
    }),
    "12.4.5.2": activity({
      title: "Engage/Retain outside counsel if necessary",
      entry: both(met("12.4.5.1"), has(placeOf(LegalMatter))),
      exit: engaged,
      tasks: {
        "12.4.5.2.N1": findFirm,
        "12.4.5.2.N2": proposeCounsel,
        "12.4.5.2.N3": updateChoice,
        "12.4.5.2.N4": askAgreement,
        "12.4.5.2.N5": correctAgreement,
        "12.4.5.2.N6": task.hole("Write down whom else the chosen lawyer acts for", "what they stand to gain and whose interest it is are a person's words, and nothing can ask a person for the fields of a record that does not exist yet, so a person writes the interest declaration"),
      },
    }),
    "12.4.5.3": activity({
      title: "Receive strategy/budget",
      entry: both(met("12.4.5.2"), has(placeOf(LegalMatter))),
      exit: budgeted,
      tasks: {
        "12.4.5.3.N1": askRoom,
        "12.4.5.3.N2": task.hole("Take in the plan and budget the lawyer sends", "nothing brings a document in from outside yet, so a person or an importer writes the record"),
        "12.4.5.3.N3": acceptBudget,
        "12.4.5.3.N4": correctRoom,
      },
    }),
    "12.4.5.4": activity({
      title: "Receive work product and manage/monitor case and work performed",
      entry: both(met("12.4.5.3"), has(placeOf(LegalMatter))),
      exit: received,
      tasks: {
        "12.4.5.4.N1": askWork,
        "12.4.5.4.N2": task.hole("Send the lawyer what is asked for and take in what they hand over", "nothing sends a message outside or brings a document in yet, so a person does both and records them"),
        "12.4.5.4.N3": checkWork,
        "12.4.5.4.N4": changeWork,
        "12.4.5.4.N5": putChoice,
        "12.4.5.4.N6": updateWorkChoice,
        "12.4.5.4.N7": askDates,
        "12.4.5.4.N8": correctDates,
      },
    }),
    "12.4.5.5": activity({
      title: "Process payment for legal services",
      entry: both(met("12.4.5.4"), has(placeOf(LegalMatter))),
      exit: settled,
      tasks: {
        "12.4.5.5.N1": proposePayment,
        "12.4.5.5.N2": updatePayment,
        "12.4.5.5.N3": askPayment,
        "12.4.5.5.N4": correctPayment,
        "12.4.5.5.N5": task.hole("Take a credit note off what a firm is owed", "an invoice record cannot hold a sum below zero, so a credit note has no record"),
        "12.4.5.5.N6": task.hole("Count what the firm was paid in the year's tax report", "no obligation or filing says which supplier it is about, so nobody can tell whether it is counted"),
      },
    }),
    "12.4.5.6": activity({
      title: "Track legal activity/performance",
      entry: met("12.4.5.5"),
      exit: tracked,
      tasks: { "12.4.5.6.N1": task.hole("Show how each matter stands to whoever asks", "the figures are worked out in legal-performance.ts, and no computed view serves them yet") },
    }),
  },
  // A day to answer, to choose or to pay passes without any record changing, so each matter is looked at every day too.
  triggers: [
    { kind: "record-state", type: LegalMatter, state: "created" }, changed(LegalMatter, ["question", "tasks"]),
    { kind: "record-state", type: DecisionRecord, state: "decided" }, { kind: "record-state", type: Contract, state: "issued" },
    { kind: "record-state", type: InterestDeclaration, state: "created" }, changed(InterestDeclaration, ["handled_by"]),
    { kind: "record-state", type: MatterBudget, state: "created" }, { kind: "record-state", type: CounselWork, state: "in-progress" },
    { kind: "record-state", type: Invoice, state: "issued" }, { kind: "schedule", every: "daily" },
  ],
});
