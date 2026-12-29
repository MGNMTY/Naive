// What a service run says, read the same way by the process that records it (5.3.3) and the one that answers for it
// (5.3.4). Pure.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { all } from "../../raises.ts";

export const runOf = (r: Rec): ServiceRun => r.value as unknown as ServiceRun;
/** Every service run, the ones that still wait for their day included. */
export const runsIn = (f: Facts): readonly ServiceRun[] => all(f, ServiceRun).map(runOf);
/** The day a moment falls on, on the clock a run of a program keeps, which knows the day and no hour. */
export const dayOf = (at: string): string => new Date(at).toISOString().slice(0, 10);

/** What a run closed with its order fell short of. No customer was let down by it, so nothing is owed for it. */
export const VOIDED = "The sales order was voided before this was delivered";
export const closedWithItsOrder = (r: ServiceRun): boolean => r.shortfall?.what === VOIDED;

/** Why a shortfall a person gave cannot stand, or null. */
export const shortfallProblem = (r: Rec, f: Facts): string | null => {
  const s = runOf(r).shortfall;
  if (!s?.what.trim()) return "it does not say what the customer did not get";
  if (s.service_level === undefined) return s.target === undefined ? null : `it names the target ${s.target} and not the service level it is in`;
  const level = all(f, ServiceLevel).find((x) => x.id === s.service_level)?.value as unknown as ServiceLevel | undefined;
  if (!level) return `there is no service level ${s.service_level}`;
  return s.target === undefined || level.targets.some((t) => t.id === s.target) ? null : `the service level ${s.service_level} has no target ${s.target}`;
};
/** How a person writes a shortfall. */
export const SHORTFALL = "Give the shortfall as {\"what\": what the customer did not get, \"caused_by\": business, customer, supplier or other, \"cause\": why, as far as it is known}, and with it the service_level and the target it fell short of, when there is one.";
