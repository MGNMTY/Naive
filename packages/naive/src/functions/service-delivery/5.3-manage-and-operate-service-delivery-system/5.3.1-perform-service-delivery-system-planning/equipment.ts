// 5.3.1.N1: the equipment an offer names that the asset register does not hold is asked for, with one request for each
// offer. It rests on the offer and the register alone, so it does not wait for a plan. What it writes was agreed as the row
// 5.3.1 of ../../what-silent-activities-write.ts, and ../../raises.ts writes it.

import type { Activity, Facts } from "../../../../engine/program/program.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import type { ServiceOffer as OfferRecord } from "../../../../records/types/records.d.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { raising } from "../../raises.ts";
import { all, equipmentAbout, forPart, lackingOf } from "./offer-parts.ts";

const offered = (f: Facts): readonly OfferRecord[] => all<OfferRecord>(f, ServiceOffer).filter((o) => o.status === "offered");

// A request says which element raised it by an APQC number, and only the process has one, so it is raised as 5.3.1 and its
// tasks are numbered under the activity here.
const raised = raising("5.3.1", "Ask for the equipment each offer needs", [{
  raises: "requests", title: "Ask for the equipment an offer needs and the register does not hold", needs: [ServiceOffer], mayRead: [FixedAsset], names: ["wants-fixed-asset--service-offer--"],
  wanted: (f) => offered(f).flatMap((o) => {
    const lacking = lackingOf(f, o);
    return lacking.length ? [{ wants: FixedAsset, subject: { type: ServiceOffer, id: o.id }, about: equipmentAbout(o, lacking), basis: [`${ServiceOffer.id}/${o.id}`] }] : [];
  }),
}], (f) => offered(f).filter((o) => !o.equipment?.length).map((o) => `${ServiceOffer.id}/${o.id} names no equipment`));

/** Asks for equipment, once for each offer, and asks a person to withdraw a request nothing calls for any more. */
export const askForEquipment: Activity = {
  ...raised,
  tasks: Object.fromEntries(Object.values(raised.tasks).map((t, n) => [`5.3.1.N1.N${n + 1}`,
    // What the plan lacks is asked for under the same number by 5.3.1.N3, which looks after its own requests.
    t.kind === "person" ? { ...t, asks: { ...t.asks, id: `5.3.1.N1.N${n + 1}.withdraw` }, only: (r, f) => !forPart(r.value["basis"]) && t.only?.(r, f) !== false } : t])),
};
