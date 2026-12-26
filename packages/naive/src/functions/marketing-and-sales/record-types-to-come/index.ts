// The record types Marketing and Sales needs and does not have, and the first drafts that should not become types.
import type { ElementId } from "../../../core/element-id.ts";
import { type as customerAccount } from "./customer-account.ts";
import { type as customerContract } from "./customer-contract.ts";
import { type as customerMerge } from "./customer-merge.ts";
import { type as loyaltyEntry } from "./loyalty-entry.ts";
import { type as partnerAgreement } from "./partner-agreement.ts";
import { type as partnerCourse } from "./partner-course.ts";
import type { TypeToCome } from "./shape.ts";
import { E3_2_6_7, E3_3_7_3, E3_5_3_13, E3_5_3_3, E3_5_3_4, E3_5_3_5, E3_5_5_4 } from "../handles.ts";

export const TYPES_TO_COME: readonly TypeToCome[] = [customerAccount, customerMerge, loyaltyEntry, partnerAgreement, customerContract, partnerCourse];

/** A drafted type that fails the test of being one fact the business asserts, and where its contents belong. */
export type NoType = {
  readonly id: string;
  readonly because: string;
  /** Fields that do not exist yet, each on a record that does. A person agrees them, and the owner of the record adds them. */
  readonly insteadOn: readonly { readonly type: string; readonly field: string; readonly holds: string; readonly forActivities: readonly ElementId[] }[];
};
export const NO_TYPE: readonly NoType[] = [
  {
    id: "bid-review",
    because: "It is a document that binds the results of three activities. The advice is on the decision, and the people who checked it are on the meeting. The chance of winning is on the opportunity already, as win_probability with its percent, the basis it rests on and the day it was judged. Which requirements we meet is on the service solution, which Service Delivery specifies, so it is read there and not stored again.",
    insteadOn: [
      { type: "service-solution", field: "meets", holds: "Whether we meet each requirement fully, partly or not, what is missing, the passage it rests on and the capability that meets it. Service Delivery owns the service solution.", forActivities: [E3_5_3_3] },
      { type: "opportunity", field: "rivals", holds: "Each rival likely to bid on this sale, how likely, whether it holds the work now, where it is stronger and weaker than us, the lowest and highest price expected from it, and for each of these whether it is known or a guess.", forActivities: [E3_5_3_4] },
      { type: "forecast", field: "opportunity", holds: "The one sale a forecast of cost and earnings is about. Finance owns the forecast.", forActivities: [E3_5_3_5] },
      { type: "quote", field: "exceptions", holds: "Each requirement or clause we do not accept, and what we offer instead.", forActivities: [E3_5_3_13] },
    ],
  },
  {
    id: "package-design",
    because: "One content of one document needs it, and the inventory item of kind packaging already is the pack. Its versions and costs are on the bill of materials, and who approved a change is on the decision.",
    insteadOn: [{ type: "inventory-item", field: "pack", holds: "The pack's form, size, material and how it opens. Supply Chain owns the inventory item.", forActivities: [E3_3_7_3] }],
  },
];

/** Fields asked for on a record of ours, by another function or by a type of ours still to come. A person agrees each one before it is added. */
export const ASKED_OF_US: readonly { readonly by: string; readonly type: string; readonly field: string; readonly holds: string; readonly spares: string; readonly forActivities: readonly string[] }[] = [
  {
    by: "finance", type: "interaction", field: "invoices",
    holds: "The bills a letter or a call to a customer was about, each by reference.",
    spares: "Finance then needs no record of its own for each step of collecting a debt.",
    forActivities: ["9.2.4.2", "9.2.4.3", "9.2.4.5", "9.2.4.7"],
  },
  {
    by: "service-delivery", type: "opportunity", field: "service",
    holds: "The service offer a sale is for, by reference, when it is for one.",
    spares: "Service Delivery then sees which open sales ask for a service without reading the words of each title.",
    forActivities: ["5.2.1.1", "5.2.1.2"],
  },
  {
    by: "marketing-and-sales", type: "sales-order", field: "contract",
    holds: "The customer contract an order is placed under, by reference, when there is one.",
    spares: "Whoever fills, bills or answers for an order then reads the terms on the contract, and the order repeats none of them.",
    forActivities: ["3.5.4.1"],
  },
];

/** References we ask another function to let point at a type of ours, once that type exists. The owner of the record adds each one after a person agreed it. */
export const ASKED_OF_OTHERS: readonly { readonly owner: string; readonly type: string; readonly field: string; readonly to: string; readonly holds: string; readonly spares: string; readonly forActivities: readonly ElementId[] }[] = [
  {
    owner: "external-relationships", type: "partner", field: "agreement", to: "partner-agreement",
    holds: "The agreement behind the relationship: a partner agreement when the partner sells for the business, and a contract as today for every other kind of partner.",
    spares: "Whoever opens a sales partner then reaches the agreement that covers it. Today the field can name a contract only, and a sales partner's agreement will no longer be one.",
    forActivities: [E3_2_6_7, E3_5_5_4],
  },
];
