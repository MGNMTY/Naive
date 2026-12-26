// finance 9.2.2 "Invoice customer" (B15, EE-340). packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree; its guards, checks and tasks are written here by pull request, as Strategy 1.1.1 does. 9.2.2.1 finds what a
// bill still needs and asks whoever keeps that record for it. The other four activities are not built.

import { e9_2_2 } from "./element.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { activity, has, process, unchecked, unwritten, type Check } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../handles.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Party } from "../../../../records/types/party.record.ts";
import { PriceList } from "../../../../records/types/price-list.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { answer } from "../business.ts";
import { overtaken, raiseTask, rewordTask, unraised, type Wanting } from "../requests.ts";
import * as details from "./9.2.2.1-maintain-customer-product-master-files/billing-details.ts";

const wanting: Wanting = { from: details.FROM, wants: details.wants, types: [Party, Customer, PriceList, ServiceOffer], reads: [Customer, PriceList], mayRead: [Party, ServiceOffer] };
const detailsAsked: Check = {
  says: "every detail a bill needs and does not have has been asked of whoever keeps the record",
  reads: [Customer, Party, PriceList, ServiceOffer, Request].map(placeOf),
  check: (f) => answer(details.figures(f), { leftOut: overtaken(wanting, f), toDo: unraised(wanting, f) }),
};

export const program = process(e9_2_2, {
  title: "Invoice customer",
  activities: {
    "9.2.2.1": activity({
      title: "Maintain customer/product master files",
      entry: has(placeOf(Customer), placeOf(PriceList)),
      exit: detailsAsked,
      tasks: {
        "9.2.2.1.N1": raiseTask(wanting, "Ask for the details a bill needs"),
        "9.2.2.1.N2": rewordTask(wanting, "Bring the request up to date"),
      },
    }),
    "9.2.2.2": activity({
      title: "Generate customer billing data",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.2.3": activity({
      title: "Transmit billing data to customers",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.2.4": activity({
      title: "Post receivable entries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.2.2.5": activity({
      title: "Resolve customer billing inquiries",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  // A clock and nothing else: this process writes the requests it reads. Daily, because no bill goes out while a detail is missing.
  triggers: [{ kind: "schedule", every: "daily" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord, Budget],
});
