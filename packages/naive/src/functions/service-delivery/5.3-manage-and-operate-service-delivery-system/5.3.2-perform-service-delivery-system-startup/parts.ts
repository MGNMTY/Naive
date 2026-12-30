// What a service system's parts show now, read from the records that hold them. Everything here is pure.
//
// Code looks at a connection, a fixed asset, a lease and a supplier. No record shows whether a role is filled or whether
// anything else is there, so for those two code only repeats what a person wrote in the part's own `check`.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import type { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { all } from "../../raises.ts";

export type Part = ServiceSystem["parts"][number];
export const systemOf = (r: Rec): Partial<ServiceSystem> => r.value;
export const partsOf = (r: Rec): readonly Part[] => systemOf(r).parts ?? [];

/**
 * For each kind of part a record holds: the field of the part that names it, the states it can be used in, and the ones it
 * can be used in with something to tell. A supplier approved with open findings may still supply, and a place given up is
 * still there until its last day. Every other state stops a system.
 */
const HELD: Readonly<Record<string, { readonly type: RecordHandle; readonly field: "connection" | "fixed_asset" | "lease" | "supplier"; readonly good: readonly string[]; readonly told: readonly string[] }>> = {
  "connection": { type: Connection, field: "connection", good: ["connected"], told: [] },
  "fixed-asset": { type: FixedAsset, field: "fixed_asset", good: ["in-use", "in-storage"], told: [] },
  "lease": { type: Lease, field: "lease", good: ["active"], told: ["notice-given"] },
  "supplier": { type: Supplier, field: "supplier", good: ["approved"], told: ["conditional"] },
};

/** What a part's record shows: whether the part can be used, in words, the record it is read from, and whether a person has to be told before they rely on it. */
export interface Look { readonly right: boolean; readonly says: string; readonly from: string; readonly told: boolean }
/** What code sees of a part, or null when no record shows one of its kind. */
export const lookAt = (f: Facts, p: Part): Look | null => {
  const kind = HELD[p.kind];
  if (!kind) return null;
  const id = p[kind.field], from = `${kind.type.id}/${id ?? ""}`, no = (says: string): Look => ({ right: false, says, from, told: false });
  if (id === undefined) return no(`it names no ${kind.type.id}`);
  const record = all(f, kind.type).find((r) => r.id === id);
  if (!record) return no(`${from} is not there`);
  // A connection that says no status is only written down, by its schema.
  const status = String(record.value["status"] ?? (p.kind === "connection" ? "declared" : "in no state its record says")), end = record.value["end"];
  if (kind.good.includes(status)) return { right: true, says: `${from} is ${status}`, from, told: false };
  if (!kind.told.includes(status)) return no(`${from} is ${status}`);
  if (typeof end === "string" && end < f.today) return no(`${from} ended on ${end}`);
  return { right: true, says: `${from} is ${status}${typeof end === "string" ? `, and its last day is ${end}` : ""}`, from, told: true };
};

const named = (p: { readonly id: string }, says: string): string => `part ${p.id}: ${says}`;
/** Every part whose record shows it cannot be used. */
export const broken = (f: Facts, r: Rec): readonly string[] => partsOf(r).flatMap((p) => { const l = lookAt(f, p); return l && !l.right ? [named(p, l.says)] : []; });
/** Whether a system was started again and not tried since. Only a person's trial takes the old reason and the old live day off, so while one is there the trial beside it is from before. */
export const startedAgain = (r: Rec): boolean => r.value["status"] === "starting" && (r.value["held_because"] !== undefined || r.value["live_since"] !== undefined);
/** Every part a person says is not right, which no record can show: one that failed in the trial, and a role or another thing that is not there. */
export const saidWrong = (r: Rec): readonly string[] => {
  const t = startedAgain(r) ? undefined : systemOf(r).trial, failed = t?.failed_part;
  return [
    ...(t && failed !== undefined ? [named({ id: failed }, `it failed in the trial of ${t.on}${t.evidence ? `: ${t.evidence}` : ""}`)] : []),
    ...partsOf(r).filter((p) => !HELD[p.kind] && p.id !== failed && p.check?.passed === false).map((p) => named(p, p.check?.evidence ?? "a person says it is not in place")),
  ];
};
/** The parts a person has to see to, because no record shows them. */
export const unseen = (r: Rec): readonly string[] => partsOf(r).filter((p) => !HELD[p.kind]).map((p) => p.role ?? p.other ?? p.id);
/** What a person is told of parts that can be used for now. */
export const warnings = (f: Facts, r: Rec): readonly string[] => partsOf(r).flatMap((p) => { const l = lookAt(f, p); return l?.told ? [named(p, l.says)] : []; });
