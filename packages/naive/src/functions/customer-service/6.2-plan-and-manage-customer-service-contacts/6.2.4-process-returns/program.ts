// customer-service 6.2.4 "Process returns". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340).
//
// A customer asks to send something back by writing in, so a return begins as a support case with the reason return. Code
// drafts it from the case and its order. An approved return commits money, so the door lets nobody but a person take it
// past a draft: their one yes puts it forward and approves it. Each unit of an approved return then has a record of its
// own, so one that never comes stays visible, and a person says when it arrived and where it ended up (Torian,
// 2026-12-26). One run serves every return. A no moves it on, and a question gives way to a return that came in since, so
// one nobody answers for holds up no other. Its test is asks-a-person-test.ts.

import { e6_2_4 } from "./element.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { activity, asWhen, changed, process, task } from "../../../../engine/program/program.ts";
import { ReturnAuthorisation } from "../../../../records/types/return-authorisation.record.ts";
import { ReturnedItem } from "../../../../records/types/returned-item.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../records/types/support-policy.record.ts";
import { caseSaysEnough, corrected, newReturns, returnsAskedAbout, returnRefused, returnShown, waitsForAnswer } from "./6.2.4.1-authorize-return/returns-asked-for.ts";
import { refundAuthorized } from "./6.2.4.2-process-return-and-record-reason/refund-authorized.ts";
import { arrivalRefused, arrivedWith, comingShown, endRefused, hereShown, isComing, isHere, returnApproved, unitsFollowed } from "./6.2.4.2-process-return-and-record-reason/units-back.ts";
import { newUnits } from "./returned-units.ts";

const APPROVE = `May the customer send this back? Say yes to approve it, and give in resolution what they get for it: refund, replace, repair or credit. Give what else you know: in amount how much they get, in valid_until the last day they may send it, and in send_back how it travels. Give lines only if less comes back than is listed here. Say no if you do not approve it. A no changes nothing on the return, so a later run of the returns asks you again.
Typed at the terminal, amount is {"value":20,"currency":"USD"}, send_back is {"to":"the returns desk","method":"a prepaid label","paid_by":"business"}, and lines is a list such as [{"item":"the-product","quantity":1}].`;
const ARRIVED = `Has this unit arrived? Say yes once it has, and give in received_on the day it did, such as 2026-12-01. Give in serial the serial number on it and in lot the id of the lot it came from, if you know them. Leave out what you do not know. When it is the last unit of the return, the same yes also writes that day on the return. Say no if it has not come yet. Then nothing is written, and you can go on with the units that did come.`;
const ENDED = `Where did this unit end up? Say yes once it is somewhere for good, and give in ended the place and the day. The place is stock, customer, supplier, used-for-parts, recycled or scrapped. If the return does not say yet when its last unit came, the same yes writes that too. Say no if that is not settled yet.
Typed at the terminal, ended is {"where":"stock","on":"2026-12-01"}.`;

/** The day the last unit came and the reason to count the return by, written with the yes about a unit. */
const lastOne = { act: modify(ReturnAuthorisation, ["received", "reason_code"]), records: arrivedWith };
const asked = { reads: [SupportCase, SalesOrder], mayRead: [ReturnAuthorisation] } as const;

export const program = process(e6_2_4, {
  title: "Process returns",
  // One try, so that somebody who says no is not asked the same thing three times over.
  maxTries: 1,
  activities: {
    "6.2.4.1": activity({
      title: "Authorize return",
      entry: caseSaysEnough,
      exit: returnsAskedAbout,
      tasks: {
        "6.2.4.1.N1": task.code.compute({ title: "Write down each return a customer asked for", act: create(ReturnAuthorisation), ...asked, compute: newReturns }),
        "6.2.4.1.N2": task.code.compute({
          title: "Put a draft right when its case or its order changed", act: modify(ReturnAuthorisation, ["customer", "order", "reason", "lines", "recall"]),
          reads: [ReturnAuthorisation], mayRead: [SupportCase, SalesOrder], compute: corrected,
        }),
        "6.2.4.1.N3": task.person({
          title: "Approve the return", act: modify(ReturnAuthorisation, ["status", "resolution", "amount", "valid_until", "send_back", "lines"]),
          reads: [ReturnAuthorisation], mayRead: [SupportCase, SalesOrder, SupportPolicy], asks: { id: "6.2.4.1-approve", text: APPROVE },
          confirm: { status: "approved" }, fill: ["resolution"], mayFill: ["amount", "valid_until", "send_back", "lines"], only: waitsForAnswer, shows: returnShown, refuses: returnRefused,
        }),
        "6.2.4.1.N4": task.code.compute({ title: "Write down each unit that is to come back", act: create(ReturnedItem), reads: [ReturnAuthorisation], mayRead: [ReturnedItem], compute: newUnits }),
      },
    }),
    "6.2.4.2": activity({
      title: "Process return and record reason",
      entry: returnApproved,
      exit: unitsFollowed,
      when: [asWhen(refundAuthorized)],
      tasks: {
        "6.2.4.2.N1": task.person({
          title: "Say when each unit arrived", act: modify(ReturnedItem, ["status", "received_on", "serial", "lot"]),
          reads: [ReturnedItem, ReturnAuthorisation], mayRead: [SupportCase, SalesOrder], asks: { id: "6.2.4.2-arrived", text: ARRIVED },
          confirm: { status: "in-progress" }, fill: ["received_on"], mayFill: ["serial", "lot"], puts: [lastOne], only: isComing, shows: comingShown, refuses: arrivalRefused,
        }),
        "6.2.4.2.N2": task.person({
          title: "Say where each unit ended up", act: modify(ReturnedItem, ["status", "ended"]),
          reads: [ReturnedItem, ReturnAuthorisation], mayRead: [SupportCase, SalesOrder], asks: { id: "6.2.4.2-ended", text: ENDED },
          confirm: { status: "resolved" }, fill: ["ended"], puts: [lastOne], only: isHere, shows: hereShown, refuses: endRefused,
        }),
      },
    }),
  },
  triggers: [
    { kind: "request" }, { kind: "record-state", type: ReturnAuthorisation, state: "created" }, changed(ReturnAuthorisation, ["status", "lines"]),
    { kind: "record-state", type: SupportCase, state: "created" }, changed(SupportCase, ["status", "reason", "customer", "product", "order", "summary", "recall"]),
    { kind: "record-state", type: SalesOrder, state: "created" }, changed(SalesOrder, ["status", "customer", "lines"]),
    { kind: "record-state", type: ReturnedItem, state: "created" }, changed(ReturnedItem, ["status", "received_on", "ended"]),
  ],
});
