// The record types Marketing and Sales asked for, the first drafts that did not become types, and the fields others asked of
// us. The folder keeps the name it had before the types were built.
import { type as customerAccount } from "./customer-account.ts";
import { type as customerMerge } from "./customer-merge.ts";
import { type as loyaltyEntry } from "./loyalty-entry.ts";
import { ON_THE_CONTRACT } from "./on-the-contract.ts";
import { type as partnerCourse } from "./partner-course.ts";
import type { NoType, TypeToCome } from "./shape.ts";
import { E3_3_7_3, E3_5_3_13, E3_5_3_3, E3_5_3_4, E3_5_3_5 } from "../handles.ts";

export const TYPES_TO_COME: readonly TypeToCome[] = [customerAccount, customerMerge, loyaltyEntry, partnerCourse];

export const NO_TYPE: readonly NoType[] = [
  {
    id: "bid-review",
    because: "It is a document that binds the results of three activities. The advice is on the decision, and the people who checked it are on the meeting. The chance of winning is on the opportunity already, as win_probability with its percent, the basis it rests on and the day it was judged. Which requirements we meet is on the service solution, which Service Delivery specifies, so it is read there and not stored again.",
    insteadOn: [
      { type: "service-solution", field: "meets", holds: "Whether we meet each requirement fully, partly or not, what is missing, the passage it rests on and the capability that meets it. Service Delivery owns the service solution.", forActivities: [E3_5_3_3] },
      { type: "opportunity", field: "rivals", holds: "Each rival likely to bid on this sale, how likely, whether it holds the work now, where it is stronger and weaker than us, the lowest and highest price expected from it, and for each of these whether it is known or a guess.", forActivities: [E3_5_3_4] },
      { type: "forecast", field: "opportunity", holds: "The one sale a forecast of cost and earnings is about. The whole business owns the forecast.", forActivities: [E3_5_3_5] },
      { type: "quote", field: "exceptions", holds: "Each requirement or clause we do not accept, and what we offer instead.", forActivities: [E3_5_3_13] },
    ],
  },
  {
    id: "package-design",
    because: "One content of one document needs it, and the inventory item of kind packaging already is the pack. Its versions and costs are on the bill of materials, and who approved a change is on the decision.",
    insteadOn: [{ type: "inventory-item", field: "pack", holds: "The pack's form, size, material and how it opens. Supply Chain owns the inventory item.", forActivities: [E3_3_7_3] }],
  },
  ...ON_THE_CONTRACT,
];

/** Fields asked for on a record of ours, by another function or by us, each a reference to a record of the type in `to`. They are agreed, as the types are. */
export const ASKED_OF_US: readonly { readonly by: string; readonly type: string; readonly field: string; readonly to: string; readonly holds: string; readonly spares: string; readonly forActivities: readonly string[] }[] = [
  {
    by: "finance", type: "interaction", field: "invoices", to: "invoice",
    holds: "The bills a letter or a call to a customer was about, each by reference.",
    spares: "Finance then needs no record of its own for each step of collecting a debt.",
    forActivities: ["9.2.4.2", "9.2.4.3", "9.2.4.5", "9.2.4.7"],
  },
  {
    by: "service-delivery", type: "opportunity", field: "service", to: "service-offer",
    holds: "The service offer a sale is for, by reference, when it is for one.",
    spares: "Service Delivery then sees which open sales ask for a service without reading the words of each title.",
    forActivities: ["5.2.1.1", "5.2.1.2"],
  },
  {
    by: "marketing-and-sales", type: "sales-order", field: "contract", to: "contract",
    holds: "The contract with the customer that an order is placed under, by reference, when there is one.",
    spares: "Whoever fills, bills or answers for an order then reads the terms on the contract, and the order repeats none of them.",
    forActivities: ["3.5.4.1"],
  },
];
