// customer-service 6.3.1 "Register products". packages/naive/importers/generate-programs.ts wrote its skeleton from the
// element tree (B15, EE-340). No activity stands under the process, so it holds one, numbered under it.
//
// A customer registers a unit by writing in, so code starts the record from the support case and its order. Which unit it
// is only the customer's own words or papers say, so a person is asked, and their yes puts the record in force (Torian,
// 2026-12-26). Each registration has a run of its own, so one nobody answers for holds up no other. Its test is
// asks-a-person-test.ts.

import { e6_3_1 } from "./element.ts";
import { create, modify } from "../../../../engine/program/acts.ts";
import { activity, changed, has, process, saying, task } from "../../../../engine/program/program.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { everyCaseWritten, inForce, isUnconfirmed, newRegistrations, registrationFault, registrationShown, statedInWords, unitConfirmed } from "./registrations.ts";

const WHICH_UNIT = `Which unit does this customer have? Say yes to put the registration in force, and give its serial number in serial, or its batch in batch when it has no serial. Give what else you know: in proof the file names or record ids that show they bought it, in bought_on the day they got it, in bought_from the shop or person when it did not come from you, and in reach how they said a safety notice may reach them and whether they also want offers. Leave out what you do not know, and never write an address or a phone number here. Say no if you do not know yet which unit it is.
Typed at the terminal, proof is a list such as ["receipt.pdf"], and reach is a group such as {"safety":"email","marketing":false}, where safety is email, phone or post.`;

export const program = process(e6_3_1, {
  title: "Register products",
  subject: ProductRegistration,
  // One try, so that somebody who says no is not asked the same thing three times over.
  maxTries: 1,
  activities: {
    "6.3.1.N1": activity({
      title: "Register products",
      // A new case starts this process, and most cases register nothing. The business is not asked for one.
      entry: saying("nothing has to be there first, because without a case that registers a unit there is nobody to ask about", has()),
      exit: unitConfirmed,
      tasks: {
        "6.3.1.N1.N1": task.code.compute({ title: "Write down who registered which product", act: create(ProductRegistration), reads: [], mayRead: [SupportCase, SalesOrder, ProductRegistration], compute: newRegistrations, check: everyCaseWritten }),
        // The case or its order may be corrected while the question stands, so the yes writes what they say by then.
        "6.3.1.N1.N2": task.person({
          title: "Say which unit it is", act: modify(ProductRegistration, ["status", "serial", "batch", "proof", "bought_from", "reach", "product", "customer", "order", "bought_on", "registered_on", "registered_by"]), reads: [ProductRegistration], mayRead: [SupportCase, SalesOrder],
          asks: { id: "6.3.1-which-unit", text: WHICH_UNIT },
          confirm: inForce, mayFill: ["serial", "batch", "proof", "bought_on", "bought_from", "reach"], only: isUnconfirmed, shows: registrationShown, refuses: registrationFault, restsOn: statedInWords,
        }),
      },
    }),
  },
  triggers: [
    { kind: "request" }, { kind: "record-state", type: ProductRegistration, state: "created" },
    { kind: "record-state", type: SupportCase, state: "created" }, changed(SupportCase, ["reason", "customer", "product", "order", "channel"]),
    changed(SalesOrder, ["status", "customer", "lines", "issue_date"]),
  ],
});
