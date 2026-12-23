// Which role decides each class of decision: what Naive ships, tightened by the business's own record (EE-017). One
// rule for both doors, so the router reading files and the kernel's door reading nodes cannot disagree.

import type { DecisionRights } from "./types/records.d.ts";

export type DecisionClass = DecisionRights["classes"][number];

/** A business's classes over the shipped ones. A class that ships as the founder's alone (`escalate`) stays so, whatever the business's record says. Pure. */
export function classesOver(shipped: DecisionRights["classes"], own: DecisionRights["classes"]): ReadonlyMap<string, DecisionClass> {
  const classes = new Map(shipped.map((c) => [c.id, c]));
  for (const c of own) {
    const was = classes.get(c.id);
    classes.set(c.id, { ...was, ...c, level: was?.level === "escalate" ? "escalate" : c.level });
  }
  return classes;
}

/** Whether this role decides the class alone, with nobody asked before or told after. Pure. */
export const decidesAlone = (classes: ReadonlyMap<string, DecisionClass>, right: string, role: string): boolean => {
  const c = classes.get(right);
  return c?.level === "decide" && c.owner === role;
};
