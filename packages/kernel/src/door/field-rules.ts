/**
 * What the door says of the fields a write changes, by the rules the node's kind gives them in the states it is in.
 *
 * They are asked of the state before the write, for a move as well as a change, and whoever writes: a rule that is
 * broken for everyone is refused and never held, because a person who accepted the draft would break it too. A field
 * a write takes away is changed like any other.
 */
import { isDeepStrictEqual } from "node:util";
import { personOrHeld, type Actor, type FieldPath, type FieldRules } from "../machine/machine.ts";
import { valuesAt, type Change } from "../reads/index.ts";

type Fields = Readonly<Record<string, unknown>>;
/** What a path holds, where it holds many or one: the items of a list, one value, or nothing. */
const items = (data: unknown, path: FieldPath): readonly unknown[] => valuesAt(data, path).flatMap((v) => (Array.isArray(v) ? v : v === null ? [] : [v]));

export type FieldAnswer =
  | { readonly then: "pass" | "hold" }
  | { readonly then: "refuse"; readonly rule: string; readonly why: string };

/** The answer of every rule in force. The first one that refuses speaks, then the first that holds. Pure. */
export const fieldsOf = (rules: readonly FieldRules[], data: unknown, change: Change, actor: Pick<Actor, "kind">): FieldAnswer => {
  const before = (data ?? {}) as Fields;
  const after = { ...Object.fromEntries(Object.entries(before).filter(([k]) => !change.removed.includes(k))), ...change.set };
  const refuse = (rule: string, why: string): FieldAnswer => ({ then: "refuse", rule, why });
  const moved = (path: FieldPath): boolean => !isDeepStrictEqual(valuesAt(before, path), valuesAt(after, path));
  let held = false;
  for (const r of rules) {
    for (const f of r.frozen ?? []) if (moved(f)) return refuse("frozen", `${f} stays as it was`);
    for (const f of r.append_only ?? []) {
      const now = items(after, f);
      if (!items(before, f).every((v, i) => isDeepStrictEqual(v, now[i]))) return refuse("append-only", `${f} may be added to, and what it says already stays`);
    }
    for (const f of r.never_widens ?? []) {
      const had = items(before, f), wider: readonly unknown[] = r.wider ? r.wider(f, valuesAt(before, f)[0], valuesAt(after, f)[0]) : items(after, f).filter((v) => !had.some((h) => (r.covers ?? isDeepStrictEqual)(h, v)));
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
