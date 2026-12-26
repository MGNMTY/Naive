// marketing-and-sales 3.5.4 "Manage sales orders". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e3_5_4 } from "./element.ts";
import { anyReady, dated, undated, waiting } from "./3.5.4.3-determine-availability/the-day-to-promise.ts";
import { REQUESTS, accepted, routed, toRaise, toReword, unasked } from "./3.5.4.4-determine-fulfillment-process/who-fills-an-order.ts";
import { needs, nothingWrong } from "../../what-a-run-reads.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Opportunity } from "../../../../records/types/opportunity.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";

export const program = process(e3_5_4, {
  title: "Manage sales orders",
  // Code works all of it out at once, so a second pass in the same run would find the same records and say the same.
  maxTries: 1,
  activities: {
    "3.5.4.1": activity({
      title: "Accept and validate sales orders",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.2": activity({
      title: "Collect and maintain account information",
      entry: unwritten,
      exit: unchecked,
      tasks: {
        "3.5.4.2.1": task.hole("Administer key account details", "not written yet"),
        "3.5.4.2.2": task.hole("Retrieve full customer details", "not written yet"),
        "3.5.4.2.3": task.hole("Modify involved party details", "not written yet"),
        "3.5.4.2.4": task.hole("Record address details", "not written yet"),
        "3.5.4.2.5": task.hole("Record contact details", "not written yet"),
        "3.5.4.2.6": task.hole("Record key customer communication profile details", "not written yet"),
        "3.5.4.2.7": task.hole("Review involved party information", "not written yet"),
        "3.5.4.2.8": task.hole("Terminate involved party information", "not written yet"),
      },
    }),
    "3.5.4.3": activity({
      title: "Determine availability",
      entry: needs("a day can be worked out for an order nobody has accepted yet", [SalesOrder, Product, ServiceOffer, ServiceEngagement, InventoryItem], anyReady, (f) => waiting(f).join("; ")),
      exit: nothingWrong("every order nobody has accepted yet has the day it can be promised", [SalesOrder, Product, ServiceOffer, ServiceEngagement, InventoryItem], undated, waiting),
      tasks: {
        "3.5.4.3.N1": task.code.compute({ title: "Put the day the customer can be promised on each draft order", reads: [SalesOrder], mayRead: [Product, ServiceOffer, ServiceEngagement, InventoryItem], act: modify(SalesOrder, ["delivery"]), compute: dated }),
      },
    }),
    "3.5.4.4": activity({
      title: "Determine fulfillment process",
      entry: needs("a person has accepted an order", [SalesOrder], (f) => accepted(f).length > 0),
      exit: nothingWrong("every accepted order says how it is filled, and whoever fills it is asked", [SalesOrder, Product, ServiceOffer, InventoryItem, Process, Request], unasked),
      tasks: {
        "3.5.4.4.N1": task.code.compute({ title: "Put the way each accepted order is filled on it", reads: [SalesOrder], mayRead: [Product, ServiceOffer, InventoryItem, Process, Request], act: modify(SalesOrder, ["fulfilment"]), compute: routed }),
        "3.5.4.4.N2": task.code.compute({ title: "Bring a request nobody has answered in line with its order", reads: [SalesOrder], mayRead: [Product, ServiceOffer, InventoryItem, Request], act: modify(Request, ["about", "basis"], { ids: REQUESTS }), compute: toReword }),
        "3.5.4.4.N3": task.code.compute({ title: "Ask whoever fills each order for its work and its goods", reads: [SalesOrder], mayRead: [Product, ServiceOffer, InventoryItem, Request], act: create(Request, "id", { ids: REQUESTS }), compute: toRaise }),
      },
    }),
    "3.5.4.5": activity({
      title: "Process back orders and updates",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.6": activity({
      title: "Handle sales order inquiries including post-order fulfillment transactions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.5.4.7": activity({
      title: "Provide product tracking",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E3_1_1] },
  writes: [Customer, DecisionRecord, Handoff, Opportunity],
});
