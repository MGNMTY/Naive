// The business's own rules as Finance's programs read them: which policy is in force on a day, and the number a limit gives.
import type { Facts } from "../../engine/program/program.ts";
import { Policy } from "../../records/types/policy.record.ts";
import { readerOf } from "./records-of-a-run.ts";

export type Limit = NonNullable<Policy["limits"]>[number];
const policies = readerOf(Policy);

/** The approved policies on a topic that were in force on a day, the newest first. One that a newer one replaced is out. */
export const inForce = (f: Facts, topic: Policy["topic"], day = f.today): readonly Policy[] => {
  const live = policies(f).map((p) => p.value).filter((p) => p.status === "approved" && p.topic === topic && p.effective_from <= day);
  return live.filter((p) => !live.some((q) => q.supersedes === p.id)).toSorted((a, b) => b.effective_from.localeCompare(a.effective_from));
};
/** The first limit on a topic that `fits`, in the newest policy in force that has one. */
export const limitOn = (f: Facts, topic: Policy["topic"], fits: (_l: Limit) => boolean, day = f.today): Limit | undefined =>
  inForce(f, topic, day).flatMap((p) => p.limits ?? []).find(fits);
/** All a limit says of what it limits, for a rule that has to recognize it. */
export const wordsOfLimit = (l: Limit): string => `${l.id.replaceAll("-", " ")} ${l.name} ${l.text ?? ""}`;
/** The number a limit gives in one of these units, such as 20 in "20 days a year", or null when it gives none. */
export const numberIn = (l: Limit, unit: string): number | null => {
  const found = new RegExp(`(\\d+(?:\\.\\d+)?)\\s*${unit}`, "i").exec(l.text ?? "");
  return found?.[1] === undefined ? null : Number(found[1]);
};
