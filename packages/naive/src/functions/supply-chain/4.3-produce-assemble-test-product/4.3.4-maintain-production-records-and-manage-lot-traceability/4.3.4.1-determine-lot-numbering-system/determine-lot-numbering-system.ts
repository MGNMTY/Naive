import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { InventoryItem } from "../../../../../records/types/inventory-item.record.ts";
import { held, question } from "../../../raise.ts";

/** A person is asked once how lots are numbered, as soon as the business traces any item by lot. */
export const determineLotNumberingSystemRule = (f: Facts): readonly Rec[] => {
  const byLot = held(f, InventoryItem).filter((i) => i.value.status !== "retired" && i.value.traced_by === "lot");
  if (byLot.length === 0) return [];
  return [question(
    "lot-numbering", "How are lots numbered?",
    ["The day and a count", "The product, the day and a count", "The supplier's own lot number and a count"],
    `Items traced by lot: ${byLot.map((i) => i.value.name).join(", ")}`,
  )];
};
