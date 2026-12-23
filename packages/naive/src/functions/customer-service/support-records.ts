// What more than one process of customer service reads the business with: its cases, its support policy, and the
// arithmetic over them. A rule only one element uses is in that element's folder.

import { Effect } from "effect";
import type { IoError } from "../../core/effect/errors.ts";
import { readRecord, recordsUnder } from "../../engine/workflow-facts.ts";
import type { SupportCase, SupportPolicy } from "../../records/types/records.d.ts";

/** Whether a case is open: its status is new, open or waiting on the customer. Pure. */
export const isOpenCase = (c: Pick<SupportCase, "status">): boolean => c.status === "new" || c.status === "open" || c.status === "waiting-on-customer";

/** Every support case the business holds. */
export const casesOf = (dir: string): Effect.Effect<SupportCase[], IoError, "naive/VentureFs"> =>
  Effect.map(recordsUnder<SupportCase>(dir, "support/cases"), (all) => all.map((c) => c.record));

/** The support policy, or null when the business has written none. */
export const policyOf = (dir: string): Effect.Effect<SupportPolicy | null, never, "naive/VentureFs"> =>
  readRecord<SupportPolicy>(dir, "support/policy.json");

/** The hours from one instant to another, or null when either is missing or is not a time. Pure. */
export const hoursBetween = (from?: string | null, to?: string | null): number | null => {
  if (!from || !to) return null;
  const a = Date.parse(from);
  const b = Date.parse(to);
  return Number.isNaN(a) || Number.isNaN(b) ? null : (b - a) / 3_600_000;
};

/** The policy target that covers a channel: the one naming it, else the one naming no channel. Pure. */
export const targetFor = (policy: SupportPolicy | null, channel: string): SupportPolicy["targets"][number] | null =>
  (policy?.targets ?? []).find((t) => t.channel === channel) ?? (policy?.targets ?? []).find((t) => !t.channel) ?? null;

/** `key` to how many of `all` it holds, in descending count then key order. Pure. */
export const tally = <T>(all: readonly T[], key: (_item: T) => string): [string, number][] => {
  const n = new Map<string, number>();
  for (const item of all) n.set(key(item), (n.get(key(item)) ?? 0) + 1);
  return [...n].toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

/** A tally as a sentence, such as "billing 3, app-access 1". Pure. */
export const counted = (rows: readonly [string, number][]): string => rows.map(([k, v]) => `${k} ${v}`).join(", ");
