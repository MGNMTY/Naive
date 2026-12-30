import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { ContinuityPlan } from "../../../../../records/types/continuity-plan.record.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";
import { E4_2_1_3 } from "../../../handles.ts";
import { held, named, request } from "../../../raise.ts";

/** Why the business would be stuck without a supplier, in words, or nothing when it would not be. */
const whyItMatters = (s: Supplier): readonly string[] => [
  ...(s.single_source ? ["is the only source"] : []),
  ...(s.risk_class === "bottleneck" || s.risk_class === "strategic" ? [`is classed ${s.risk_class}`] : []),
];

/** A continuity plan is wanted for each supplier in use that is the only source, or that is classed bottleneck or strategic. */
export const establishMaterialsManagementContingencyPlansRule = (f: Facts): readonly Rec[] =>
  held(f, Supplier).filter((s) => s.value.status === "approved" || s.value.status === "conditional").flatMap((s) => {
    const why = whyItMatters(s.value);
    if (why.length === 0) return [];
    const items = held(f, InventoryItem).filter((i) => i.value.supplier === s.id && i.value.status !== "retired");
    const from = items.length > 0 ? `These items come from it: ${items.map((i) => i.value.name).join(", ")}` : "No item names it";
    return [request({
      from: E4_2_1_3, wants: ContinuityPlan, subject: { type: Supplier, id: s.id },
      about: `${s.value.name} ${why.join(" and ")}. ${from}`,
      basis: [named(Supplier, s.id), ...items.map((i) => named(InventoryItem, i.id))],
    })];
  });
