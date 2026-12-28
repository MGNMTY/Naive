// The guard beside the journal entry's generated table (layer B): the books balance. An entry that stands, which is one
// issued, disputed or settled, has equal debits and credits in every currency; a draft may differ, and a void one is not
// asked. An entry that was already out of balance keeps its lines through a write that leaves them alone. Pure.
//
//   outOfBalance(before, after)   why the write would leave a standing entry out of balance, or null

import { isDeepStrictEqual } from "node:util";
import { exact, moneyOf, said } from "../../core/money.ts";

type Fields = Readonly<Record<string, unknown>>;
const STANDS: ReadonlySet<unknown> = new Set(["issued", "disputed", "settled"]);
const fieldsOf = (x: unknown): Fields => (x !== null && typeof x === "object" && !Array.isArray(x) ? x as Fields : {});

/** Why a write would leave a standing entry out of balance, or null. */
export function outOfBalance(before: unknown, after: unknown): string | null {
  const was = fieldsOf(before), entry = fieldsOf(after);
  if (!STANDS.has(entry["status"])) return null;
  if (STANDS.has(was["status"]) && isDeepStrictEqual(was["lines"], entry["lines"])) return null;
  const totals = new Map<string, { debit: bigint; credit: bigint }>();
  for (const line of Array.isArray(entry["lines"]) ? entry["lines"] : []) {
    for (const side of ["debit", "credit"] as const) {
      const money = moneyOf(fieldsOf(line)[side]);
      if (!money) continue;
      const total = totals.get(money.currency) ?? { debit: 0n, credit: 0n };
      total[side] += exact(money.value);
      totals.set(money.currency, total);
    }
  }
  const apart = [...totals].filter(([, t]) => t.debit !== t.credit)
    .map(([currency, t]) => `the debits come to ${said(t.debit, currency)} and the credits to ${said(t.credit, currency)}`);
  return apart.length ? `Journal entry ${String(entry["id"])} does not balance, so nothing was saved: ${apart.join("; ")}. Make the two sides equal in each currency, or keep it as a draft until they are` : null;
}
