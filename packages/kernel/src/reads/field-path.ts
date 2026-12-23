import type { FieldPath } from "../machine/machine.ts";

/** The values at a path of what a node says: `owner`, `claim.by`, or `approvers[]` for every item. */
export const valuesAt = (data: unknown, path: FieldPath): readonly unknown[] => {
  let at: readonly unknown[] = [data];
  for (const step of path.split(".")) {
    const list = step.endsWith("[]"), key = list ? step.slice(0, -2) : step;
    at = at.flatMap((x) => { const v = x !== null && typeof x === "object" ? (x as Record<string, unknown>)[key] : undefined; return list ? (Array.isArray(v) ? v : []) : v === undefined ? [] : [v]; });
  }
  return at;
};
