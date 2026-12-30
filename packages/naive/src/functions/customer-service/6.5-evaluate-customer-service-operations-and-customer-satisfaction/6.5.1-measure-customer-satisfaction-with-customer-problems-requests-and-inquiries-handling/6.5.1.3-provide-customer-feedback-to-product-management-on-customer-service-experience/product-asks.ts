// 6.5.1.3: what the product is asked for once a person has decided that the product should change. The cases the decision
// cites are the examples. The request names a case and its product, and never the customer.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { held, pathOf, request } from "../../../activity-tasks.ts";
import { CHANGE_PRODUCT, IMPROVE } from "../6.5.1.2-analyze-customer-service-data-and-identify-improvement-opportunities/handling-satisfaction.ts";
import { grouped, raisedFromOne } from "../../monthly-measures.ts";

const ME = "6.5.1.3";
const toChange = (f: Facts) => held(f, DecisionRecord).filter((d) => d.id.startsWith(IMPROVE) && d.status === "decided" && d.answer === CHANGE_PRODUCT);

/** One request for each such decision. A case that names no product is no example. */
export const productAsks = (f: Facts): readonly Rec[] => toChange(f).map((d) => {
  const cited = new Set((d.reasons ?? []).flatMap((r) => (r.citations ?? []).map((c) => c.ref)));
  const examples = held(f, SupportCase).filter((c) => c.product !== undefined && cited.has(pathOf(SupportCase, c.id)));
  const struggles = grouped(examples, (c) => (c.reason === undefined ? c.product : `${c.reason} on ${c.product}`)).map(([what, all]) => `${what} (${all.length} ${all.length === 1 ? "case" : "cases"})`);
  return request(f, ME, ProductCapability, { type: DecisionRecord, id: d.id }, examples.map((c) => `support-case/${c.id}`),
    `The decision ${d.id} is to change the product. ${struggles.length ? `Customers struggle with ${struggles.join(", ")}.` : "No case it rests on names a product."}`);
});
/** Whether the yes behind a request is there no longer. */
export const yesGone = (r: Rec, f: Facts): boolean => r.value["from"] === ME && !raisedFromOne(r, new Set(toChange(f).map((d) => `decision-record/${d.id}`)));
