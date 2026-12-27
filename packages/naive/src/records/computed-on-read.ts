// The record types that are worked out each time somebody reads one, and are kept nowhere (EE-639).
//
//   COMPUTED_ON_READ        their ids
//   isComputedOnRead(id)    whether a record type is one of them
//   computedAt(path)        the one of them whose address a logical path is, or null
//
// The data model still gives each one its paths, because a path is the address its route answers at and the name other
// records cite it by. No file sits there. packages/naive/src/store/record-write.ts refuses to write one,
// packages/naive/src/router/computed.ts works one out for a read, and
// packages/naive/src/checks/check-record-obligations.ts fails when one has a table or a file again.
import { globRegExp, readDataModel } from "./index.ts";

/** The record types nothing stores. A type joins this list when its computation exists and its readers use it. */
export const COMPUTED_ON_READ = ["activity-summary", "competitive-landscape", "decision-impact", "idea-graph"] as const satisfies readonly string[];
export type ComputedOnRead = (typeof COMPUTED_ON_READ)[number];

/** Whether a record type is worked out when it is read. */
export const isComputedOnRead = (id: string | null | undefined): id is ComputedOnRead => (COMPUTED_ON_READ as readonly (string | null | undefined)[]).includes(id);

let addresses: { id: ComputedOnRead; at: RegExp }[] | null = null;
/**
 * The type whose address a logical path is, or null. The paths are read as the data model writes them, from an
 * instance's root, so product/decisions/price.impact.json is an address as decisions/price.impact.json is.
 */
export const computedAt = (logical: string): ComputedOnRead | null => {
  addresses ??= readDataModel().records.flatMap((r) => (isComputedOnRead(r.id) ? r.paths.filter((p) => p.startsWith("instance/")).map((p) => ({ id: r.id as ComputedOnRead, at: globRegExp(p) })) : []));
  return addresses.find((a) => a.at.test(`instance/venture/${logical}`))?.id ?? null;
};

/** Why a write of one is refused, in the words the writer and the door both use. */
export const refusalOf = (id: ComputedOnRead, logical: string): string => `${logical} is not written: ${id} is worked out when it is read, from the records it follows from, and is kept nowhere (EE-639)`;
