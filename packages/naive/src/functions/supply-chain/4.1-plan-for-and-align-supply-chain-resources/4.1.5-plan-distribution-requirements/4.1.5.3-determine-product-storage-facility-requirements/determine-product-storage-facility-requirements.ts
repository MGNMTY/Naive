import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { ProcurementPlan } from "../../../../../records/types/procurement-plan.record.ts";
import { E4_1_5_3 } from "../../../handles.ts";
import { held, named, requestAgain } from "../../../raise.ts";
import { distributionPlans } from "../../distribution-plans.ts";

const CUBIC_MM_IN_A_CUBIC_METRE = 1e9;
/** A place's name as part of an id. Two spellings that come to the same are one place. A letter outside a to z is written as its number, so two places in another script stay two. */
const asId = (place: string): string => place.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/[^a-z0-9-]/gu, (c) => (c.codePointAt(0) ?? 0).toString(16));

/** How many units one case of an item holds and the room it fills, or null when the business has no size for it. */
const caseOf = (item: InventoryItem | undefined): { readonly units: number; readonly cubicMm: number } | null => {
  for (const p of item?.packaging ?? []) if (p.level === "case" && p.length_mm && p.width_mm && p.height_mm) return { units: p.units, cubicMm: p.length_mm * p.width_mm * p.height_mm };
  return null;
};

/** Room is wanted at each place an approved distribution plan holds stock at: how many cases, how many cubic metres, and which items have no size to count by. */
export const determineProductStorageFacilityRequirementsRule = (f: Facts): readonly Rec[] => {
  const items = new Map(held(f, InventoryItem).map((i) => [i.id, i.value]));
  return distributionPlans(f).flatMap((plan) => {
    const demand = (plan.value.demand ?? []).flatMap(({ place, item, quantity }) => place && item ? [{ place, item, quantity }] : []);
    return [...new Set(demand.map((d) => asId(d.place)))].map((at) => {
      const there = demand.filter((d) => asId(d.place) === at);
      const sized = there.map((d) => ({ ...d, box: caseOf(items.get(d.item)) }));
      const filled = sized.flatMap(({ box, quantity }) => box ? [{ cases: Math.ceil(quantity / box.units), cubicMm: box.cubicMm }] : []);
      const cases = filled.reduce((sum, x) => sum + x.cases, 0), cubicMm = filled.reduce((sum, x) => sum + x.cases * x.cubicMm, 0);
      const noSize = [...new Set(sized.filter((d) => d.box === null).map((d) => d.item))];
      return requestAgain(f, {
        from: E4_1_5_3, wants: Lease, subject: { type: ProcurementPlan, id: `${plan.id}-${at}` },
        about: `${there[0]?.place ?? at} must hold ${cases} cases, ${cubicMm / CUBIC_MM_IN_A_CUBIC_METRE} cubic metres${noSize.length > 0 ? `. With no size: ${noSize.join(", ")}` : ""}`,
        basis: [named(ProcurementPlan, plan.id), ...there.filter((d) => items.has(d.item)).map((d) => named(InventoryItem, d.item))],
      });
    });
  });
};
