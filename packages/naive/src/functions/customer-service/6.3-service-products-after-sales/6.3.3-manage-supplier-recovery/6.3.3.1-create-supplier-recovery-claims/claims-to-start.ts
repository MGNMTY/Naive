// The claim on each supplier a person chose: what was wrong, what failed and what proves it, from the case and its
// warranty claims. What the business wants from the supplier is a person's to say, so no claim exists before they do.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { ProductRegistration } from "../../../../../records/types/product-registration.record.ts";
import { SupplierRecoveryClaim } from "../../../../../records/types/supplier-recovery-claim.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { WarrantyClaim } from "../../../../../records/types/warranty-claim.record.ts";
import { held, record } from "../../../activity-tasks.ts";
import { spentOn } from "../../warranty-claims.ts";
import { caseOf, chosenSuppliers, claimIdFor, goodsInWords } from "../recovery-claims.ts";

const warrantyClaimsOf = (f: Facts, of: string) => held(f, WarrantyClaim).filter((w) => w.case === of && w.status !== "withdrawn");
/** The part each warranty claim says failed, with the number of the registered unit it was in. */
const goodsOf = (f: Facts, of: string) => warrantyClaimsOf(f, of).flatMap(({ failed_part: part, registration }) => {
  const unit = held(f, ProductRegistration).find((u) => u.id === registration), number = unit?.serial ?? unit?.batch;
  return part ? [{ what: part.name, ...(part.number === undefined ? {} : { part_number: part.number }), count: 1, ...(number === undefined ? {} : { ids: [number] }) }] : [];
});

/** The claims to start: a person chose the supplier, the case says why the product failed, and nobody wrote a claim on that decision yet. */
export const claimsToStart = (f: Facts): readonly Rec[] => {
  const there = held(f, SupplierRecoveryClaim);
  return chosenSuppliers(f).flatMap(({ decision, supplier, of }) => {
    const id = claimIdFor(of), fault = held(f, SupportCase).find((c) => c.id === of)?.root_cause;
    if (!fault || there.some((c) => c.id === id || c.decision === decision.id)) return [];
    const goods = goodsOf(f, of), proof = warrantyClaimsOf(f, of).map((w) => w.id);
    return [record({ id, supplier: supplier.id, fault, goods: goods.length ? goods : undefined, proof: proof.length ? proof : undefined, decision: decision.id })];
  });
};

/** Who the claim is on, for what and why it matters, as a person reads it before they answer. */
export const claimShown = (r: Rec, f: Facts): string => {
  const c = r.value as Partial<SupplierRecoveryClaim>, about = held(f, SupportCase).find((x) => x.id === caseOf(r.id)), supplier = held(f, Supplier).find((s) => s.id === c.supplier);
  const cost = about ? spentOn(f, about) : undefined;
  return `You chose to claim from ${supplier?.name ?? c.supplier} for the case ${about?.id ?? r.id}${about?.product ? `, about ${about.product}` : ""}. What was wrong: ${c.fault}. The goods at fault: ${goodsInWords(c.goods)}. ${cost === undefined ? "The case does not say what it cost you." : `The case cost you ${cost}.`} Until there is a claim, you pay for a fault the supplier may have caused.`;
};

/** Why a claim cannot stand as a person filled it in, or null: a cost whose sum is not its quantity times its rate, within what rounding the rate can do. */
export const claimFault = (r: Rec): string | null => {
  for (const { what, quantity, rate, sum } of (r.value as Partial<SupplierRecoveryClaim>).costs ?? [])
    if (quantity !== undefined && rate !== undefined && Math.abs(quantity * rate - sum.amount) > 0.005 * (quantity + 1) + 1e-9) return `costs says ${what} came to ${sum.amount} ${sum.currency}, and ${quantity} times ${rate} is ${Number((quantity * rate).toFixed(2))}`;
  return null;
};
