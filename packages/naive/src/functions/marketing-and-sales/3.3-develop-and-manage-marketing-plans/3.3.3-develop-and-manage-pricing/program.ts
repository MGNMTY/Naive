// marketing-and-sales 3.3.3 "Develop and manage pricing". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_3_3 } from "./element.ts";
import { create, modify, own } from "../../../../engine/program/acts.ts";
import { activity, ofOwn, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { exchanges, noticesToSend, someoneToTell, unsaid, waitsForAWord } from "./3.3.3.9-communicate-and-implement-price-changes/price-notice.ts";
import { controlled, toRaise, toRewrite, unasked, wrongRequest } from "./3.3.3.10-achieve-regulatory-approval-for-pricing/price-approval.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  priceNoticesSent: {
    id: "priceNoticesSent",
    text: "This price list replaces an earlier one, and each customer below bought something whose price it changes. Send each of them the words beside their name, whichever way you write to them. Say yes once all of them are sent. Your yes keeps one exchange for each customer, with those words, sent by you at the moment you say yes, and changes nothing on the price list. Say no while any of them is still to be sent.",
  },
  approvalRequest: {
    id: "approvalRequest",
    text: "An authority sets the price of what is sold here, so Risk and compliance is asked to apply for its approval. Write only the field about: one sentence that asks to apply to the authority that sets this price, says where, the price asked for, what it is per, and what is sold. Write the price, what it is per and the name of what is sold exactly as you were shown them. Write each place by the code you were shown, or say everywhere the business sells when that is what you were shown. After the name, say what the product is in a few words taken from its description. Leave that part out when the product has no record or its description does not say what the product is. Add no other price, place, law or authority. When request_now is there, keep its words wherever they still hold.",
  },
} as const;

/** The requests of 3.3.3.10 in this process, by how their ids begin. */
const APPROVALS = { ids: ["wants-filing-"] as [string] };
/** The notices 3.3.3.9 keeps of what each customer was told, by how their ids begin. */
const NOTICES = { ids: ["price-notice-"] as [string] };

export const program = process(e3_3_3, {
  title: "Develop and manage pricing",
  activities: {
    "3.3.3.1": activity({
      title: "Understand resource requirements for each product/service and delivery channel/method",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.2": activity({
      title: "Determine corporate incentives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.3": activity({
      title: "Determine pricing based on volume/unit forecast",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.4": activity({
      title: "Execute pricing plan",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.5": activity({
      title: "Evaluate pricing performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.6": activity({
      title: "Refine pricing as needed",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.7": activity({
      title: "Implement promotional pricing programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.8": activity({
      title: "Implement other retail pricing programs",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.9": activity({
      title: "Communicate and implement price changes",
      entry: needs("an approved price list that replaces another changes the price of something a named customer bought", [PriceList, SalesOrder], someoneToTell),
      exit: ofOwn("3.3.3", nothingWrong("each customer who bought something whose price changes was told, as a person says", [PriceList, SalesOrder, Interaction], unsaid), own(Interaction, NOTICES.ids)),
      tasks: {
        // The person is asked about the list, because the exchange is not there until they say it took place.
        "3.3.3.9.N1": task.person({
          title: "Say that the notices of each new price list were sent", act: modify(PriceList, ["updated"]), reads: [PriceList, SalesOrder], asks: prompts.priceNoticesSent,
          only: waitsForAWord, shows: noticesToSend, restsOn: noticesToSend, confirm: () => ({}), puts: [{ act: create(Interaction, "id", NOTICES), records: exchanges }],
        }),
      },
    }),
    "3.3.3.10": activity({
      title: "Achieve regulatory approval for pricing",
      entry: needs("a price list in use or in preparation holds a price an authority sets, for something that is still sold", [PriceList], (f) => controlled(f).length > 0),
      exit: ofOwn("3.3.3", nothingWrong("each price an authority sets has a request to apply for its approval, as the price is now", [PriceList, Request], unasked("3.3.3.10.N1", "3.3.3.10.N2")), own(Request, APPROVALS.ids)),
      // A request that waits is brought up to date before a new one is raised, so none is written twice in one run.
      tasks: {
        "3.3.3.10.N1": task.worker.generate({
          title: "Bring each request nobody has answered up to date with its price", act: modify(Request, ["basis", "about"], APPROVALS),
          reads: [PriceList], mayRead: [Product], fills: ["id", "about"], prompt: prompts.approvalRequest, each: toRewrite, refuse: wrongRequest,
        }),
        "3.3.3.10.N2": task.worker.generate({
          title: "Ask Risk and compliance to apply for the approval of each price an authority sets", act: create(Request, "id", APPROVALS),
          reads: [PriceList], mayRead: [Product], fills: ["id", "about"], prompt: prompts.approvalRequest, each: toRaise, refuse: wrongRequest,
        }),
      },
    }),
    "3.3.3.11": activity({
      title: "Conduct competitive pricing review (online, offline etc.)",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.3.3.12": activity({
      title: "Determine customer segment specific pricing",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
});
