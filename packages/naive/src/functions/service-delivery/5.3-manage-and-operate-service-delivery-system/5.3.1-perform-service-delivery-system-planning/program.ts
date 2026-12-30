// service-delivery 5.3.1 "Perform service delivery system planning". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// It runs once for each service offer. APQC names no activity under this process, so its activities are numbered N1 to N3.

import { e5_3_1 } from "./element.ts";
import { activity, both, changed, has, met, process, task } from "../../../../engine/program/program.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { askForEquipment } from "./equipment.ts";
import { askedFor, askForParts } from "./missing-parts.ts";
import { agreed, agreePlan, draftPlan, redraftPlan } from "./plan.ts";

export const program = process(e5_3_1, {
  title: "Perform service delivery system planning",
  subject: ServiceOffer,
  // An offer off sale can leave a plan and open requests behind, and only a person clears those.
  evenEnded: true,
  activities: {
    // First, because it waits for nobody: a plan waits for a person.
    "5.3.1.N1": askForEquipment,
    "5.3.1.N2": activity({
      title: "Plan what the offer is delivered on",
      entry: has(placeOf(ServiceOffer)),
      exit: agreed,
      tasks: {
        "5.3.1.N2.N1": draftPlan,
        "5.3.1.N2.N2": redraftPlan,
        "5.3.1.N2.N3": agreePlan,
      },
    }),
    "5.3.1.N3": activity({
      title: "Ask for what the plan is missing",
      entry: both(has(placeOf(ServiceOffer)), met("5.3.1.N2")),
      exit: askedFor,
      tasks: {
        "5.3.1.N3.N1": askForParts,
        "5.3.1.N3.N2": task.hole("Hold what the plan can carry and what it costs against the demand and the budget", "service demand is computed by 5.2.1.2, which is not written, and no record holds what a part costs"),
      },
    }),
  },
  // Something the business lost starts nothing, so a weekly look finds it.
  triggers: [
    { kind: "record-state", type: ServiceOffer, state: "offered" }, changed(ServiceOffer, ["name", "includes", "equipment", "places"]), { kind: "schedule", every: "weekly" },
    { kind: "record-state", type: Connection, state: "connected" }, { kind: "record-state", type: FixedAsset, state: "created" },
    { kind: "record-state", type: Lease, state: "active" }, { kind: "record-state", type: Supplier, state: "approved" },
    { kind: "record-state", type: Request, state: "rejected" }, { kind: "request" },
  ],
});
