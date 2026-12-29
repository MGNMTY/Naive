// The customers the business looks after, which 3.5.2.1, 3.5.2.3 and 3.5.2.4 each start from. Pure.
import type { SalesOrder } from "../../../../records/types/sales-order.record.ts";

/** The customers named on an order somebody placed and nobody took back. A draft is no order yet, and most shop sales name nobody. */
export const customersOf = (orders: readonly Pick<SalesOrder, "customer" | "status">[]): readonly string[] =>
  [...new Set(orders.flatMap((o) => o.customer && o.status !== "draft" && o.status !== "void" ? [o.customer] : []))].toSorted();
