/**
 * What the door says of the fields a write changes, by the rules the node's kind gives them in the states it is in.
 *
 * They are asked of the state before the write, for a move as well as a change, and whoever writes: a rule that is
 * broken for everyone is refused and never held, because a person who accepted the draft would break it too. A field
 * a write takes away is changed like any other.
 */
import { isDeepStrictEqual } from "node:util";
import { personOrHeld, type Actor, type FieldPath, type FieldRules } from "../machine/machine.ts";
import type { Change } from "../reads/index.ts";

type Fields = Readonly<Record<string, unknown>>;
const isObj = (x: unknown): x is Fields => x !== null && typeof x === "object" && !Array.isArray(x);
const at = (data: unknown, path: FieldPath): unknown => path.split(".").reduce<unknown>((v, step) => (isObj(v) ? v[step] : undefined), data);
/** What a field that may hold many holds: a list's items, one value, or nothing. */
const items = (v: unknown): readonly unknown[] => (Array.isArray(v) ? v : v === undefined || v === null ? [] : [v]);

export type FieldAnswer =
  | { readonly then: "pass" | "hold" }
  | { readonly then: "refuse"; readonly rule: string; readonly why: string };

/** The answer of every rule in force. The first one that refuses speaks, then the first that holds. Pure. */
export const fieldsOf = (rules: readonly FieldRules[], data: unknown, change: Change, actor: Pick<Actor, "kind">): FieldAnswer => {
  const before = isObj(data) ? data : {};
  const after = { ...Object.fromEntries(Object.entries(before).filter(([k]) => !change.removed.includes(k))), ...change.set };
  const refuse = (rule: string, why: string): FieldAnswer => ({ then: "refuse", rule, why });
  const moved = (path: FieldPath): boolean => !isDeepStrictEqual(at(before, path), at(after, path));
  let held = false;
  for (const r of rules) {
    for (const f of r.frozen ?? []) if (moved(f)) return refuse("frozen", `${f} stays as it was`);
    for (const f of r.append_only ?? []) {
      const now = items(at(after, f));
      if (!items(at(before, f)).every((v, i) => isDeepStrictEqual(v, now[i]))) return refuse("append-only", `${f} may be added to, and what it says already stays`);
    }
    for (const f of r.never_widens ?? []) {
      const had = items(at(before, f)), wider: readonly unknown[] = r.wider ? r.wider(f, at(before, f), at(after, f)) : items(at(after, f)).filter((v) => !had.some((h) => (r.covers ?? isDeepStrictEqual)(h, v)));
      if (wider.length) return refuse("never-widens", `${f} never widens: ${wider.map((v) => (typeof v === "string" ? v : JSON.stringify(v))).join(", ")} is not in what it was given`);
    }
    const own = r.person_only;
    if (own && personOrHeld(actor) !== "pass") for (const f of own.fields) if (moved(f)) {
      // A system reports what it saw and drafts nothing, so there is nothing of its to hold.
      if (own.agent === "refuse" || actor.kind === "system") return refuse(own.refuse_rule ?? "authority", `only a person changes ${f}`);
      held = true;
    }
  }
  return { then: held ? "hold" : "pass" };
};
