// 5.3.1.N3: what the agreed plan needs that the business does not have is asked for, with a request that names the record
// type, so whoever writes that type answers it. Nothing is bought here: a request spends no money. When something new is
// on record that a missing part could be, 5.3.1.N2 writes the plan again and a person agrees it, so no part of an agreed
// plan is ever filled in behind the back of the person who agreed it. Equipment the offer itself names is asked for by
// 5.3.1.N1, in one request, and never a second time here.

import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { task, type Check, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import type { Request as RequestRecord, ServiceOffer as OfferRecord, ServiceSystem as SystemRecord } from "../../../../records/types/records.d.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { about, HELD, inEquipment, listed, meansFor, meansOf, missingIn, onSale, partAskedFor, planOf, raisedFor, requestFor, wordsOf } from "./offer-parts.ts";

/** The agreed plan this activity works on, or null: a draft is still a person's to agree, and a system that was started is looked after by process 5.3.2. */
const agreedPlan = (f: Facts): { readonly offer: OfferRecord; readonly plan: SystemRecord } | null => {
  const offer = onSale(f), plan = offer && planOf(f, offer);
  return offer && plan?.status === "planned" ? { offer, plan } : null;
};

/** Asks for each part the business does not have, once. */
export const askForParts = task.code.compute({
  title: "Ask for each part the business does not have",
  // A request is named for the record it asks for, so these are all the names this task may write.
  act: create(Request, "id", { ids: ["wants-connection--service-offer--", "wants-fixed-asset--service-offer--", "wants-lease--service-offer--", "wants-supplier--service-offer--"] }),
  reads: [ServiceOffer],
  // An offer that is not on sale has no plan, and then nothing is asked for.
  mayRead: [ServiceSystem, Request, Connection, FixedAsset, Lease, Supplier],
  compute: (f) => {
    const at = agreedPlan(f), taken = new Set<string>();
    return at ? missingIn(f, at.plan.parts).filter((p) => !inEquipment(f, at.offer, at.plan.parts, p) && !requestFor(f, at.offer, at.plan, at.plan.parts, p)).map((p): Rec => {
      const id = requestIdFor(HELD[p.kind].type, { type: ServiceOffer, id: partAskedFor(f, at.offer, p, taken) });
      taken.add(id);
      return { id, value: { id, wants: HELD[p.kind].type.id, about: about(at.offer, p), from: "5.3.1", basis: [`${ServiceOffer.id}/${at.offer.id}`, `${ServiceSystem.id}/${at.plan.id}`], raised: f.today, status: "requested" } satisfies RequestRecord };
    }) : [];
  },
});

/** The activity's exit check: every missing part of the agreed plan was asked for. What the plan still waits on is said with the pass. */
export const askedFor: Check = {
  says: "every part of the agreed plan is on record, or was asked for",
  reads: [ServiceOffer, ServiceSystem, Request, Connection, FixedAsset, Lease, Supplier].map(placeOf),
  check: (f) => {
    const at = agreedPlan(f);
    if (!at) return { ok: true, why: "no agreed plan waits to be started up" };
    const means = meansOf(f), missing = missingIn(f, at.plan.parts), asked = missing.map((p) => requestFor(f, at.offer, at.plan, at.plan.parts, p));
    const silent = missing.filter((p, n) => !asked[n] && !inEquipment(f, at.offer, at.plan.parts, p));
    if (silent.length) return { ok: false, why: `nobody was asked for ${listed(silent.map(wordsOf))}` };
    const broken = at.plan.parts.flatMap((p) => { const m = meansFor(means, p); return m?.trouble ? [`${m.id} ${m.trouble}`] : []; });
    const nobodys = at.plan.parts.filter((p) => p.kind === "other"), done = new Set(asked.map((r) => r?.id));
    const over = raisedFor(f, at.offer).filter((r) => r.status === "requested" && !done.has(r.id)).map((r) => r.id);
    return {
      ok: true, why: missing.length ? `${missing.length} missing part${missing.length === 1 ? "" : "s"} asked for` : "no part has to be asked for",
      lowers: [
        ...missing.map((p, n) => `${wordsOf(p)} ${asked[n]?.status === "approved" ? "was granted and is not on record yet" : asked[n] ? "was asked for and is not here yet" : "is equipment the offer names, and is asked for when this runs again"}`),
        ...broken,
        ...nobodys.map((p) => `no record holds ${wordsOf(p)}, so ${p.owner ?? at.plan.owner ?? "its owner"} has to see to it`),
        ...(over.length ? [`${listed(over)} ${over.length === 1 ? "is" : "are"} no longer needed, and only a person can withdraw a request`] : []),
        "the demand is not worked out yet, so nobody has held what the plan can carry against it",
      ].join("; "),
    };
  },
};
