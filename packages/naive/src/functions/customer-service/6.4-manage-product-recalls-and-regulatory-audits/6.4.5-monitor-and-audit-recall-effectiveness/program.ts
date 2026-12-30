// customer-service 6.4.5 "Monitor and audit recall effectiveness". packages/naive/importers/generate-programs.ts wrote its
// skeleton from the element tree (B15, EE-340). No activity stands under the process, so it holds one, numbered under it.
//
// Code writes down who bought the recalled product and how many, because the orders say so. Everything else on the record
// is what a person found when they checked: the run keeps what it has, asks, and writes on the yes (Torian, 2026-12-26).
// Each holder has a run of its own, so one nobody answers for holds up no other. Its test is recall-holders-test.ts.

import { e6_4_5 } from "./element.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { activity, changed, has, process, saying, task } from "../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { RecallHolder } from "../../../../records/types/recall-holder.record.ts";
import { Recall } from "../../../../records/types/recall.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { everyBuyerWritten, holderChecked, holderShown, isUnchecked, newHolders, recounted } from "./recall-holders.ts";

/** What a person is asked about each holder. A list is typed at the terminal as data, so the question shows one. */
const CHECK = `Did you check on this holder? Say yes once somebody has, and give in checked how it was checked, by whom, on what day, how many units they still had, and whether the recall was effective, ineffective, or the holder is out-of-business. Give what else you know: in told each time they were told and whether it reached them, in answer what they said, and in done what was done with their units. Leave out what you do not know. Say no if nobody has checked yet.
Typed at the terminal, checked is a list such as [{"how":"a call","by":"who checked","on":"2026-12-01","units_left":0,"verdict":"effective"}]. told and done are lists too, and answer is one such as {"what":"will-return","on":"2026-12-01"}.`;
const inputs = { reads: [], mayRead: [Recall, SalesOrder, RecallHolder] } as const;

export const program = process(e6_4_5, {
  title: "Monitor and audit recall effectiveness",
  subject: RecallHolder,
  // One try, so that somebody who says no is not asked the same thing three times over. A yes with a check in it goes on by itself.
  maxTries: 1,
  activities: {
    "6.4.5.N1": activity({
      title: "Monitor and audit recall effectiveness",
      // An order starts this process, and most businesses have no recall. They are not asked for one.
      entry: saying("nothing has to be there first, because without a recall in progress there is nobody to ask about", has()),
      exit: holderChecked,
      tasks: {
        "6.4.5.N1.N1": task.code.compute({ title: "Write down who bought the recalled product", act: create(RecallHolder), ...inputs, compute: newHolders, check: everyBuyerWritten }),
        "6.4.5.N1.N2": task.code.compute({ title: "Count the units again when the orders changed", act: modify(RecallHolder, ["units"]), ...inputs, compute: recounted }),
        "6.4.5.N1.N3": task.person({
          title: "Say what the check on each holder found", act: modify(RecallHolder, ["told", "answer", "done", "checked"]), reads: [RecallHolder],
          asks: { id: "6.4.5-check", text: CHECK },
          confirm: {}, fill: ["checked"], mayFill: ["told", "answer", "done"], mayRead: [Recall, SalesOrder], only: isUnchecked, shows: holderShown,
          refuses: (r) => (Array.isArray(r.value["checked"]) && r.value["checked"].length ? null : "it does not say how the holder was checked"),
        }),
      },
    }),
  },
  triggers: [
    { kind: "request" }, { kind: "record-state", type: RecallHolder, state: "created" }, changed(Recall, ["status", "product"]),
    { kind: "record-state", type: SalesOrder, state: "created" }, changed(SalesOrder, ["status", "customer", "lines"]),
  ],
});
