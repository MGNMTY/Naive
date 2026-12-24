/**
 * Erasing a person, as a node of the kernel's own `erasure` kind: `erasure/<person>`, whose one event is their
 * tombstone. The line names them and holds nothing they said. Once it is kept the host destroys their key, and every
 * part sealed under it is unreadable in every copy, while each line still proves what was signed.
 * Model: box-erasure.
 */
import { none } from "../machine/kind-aspects.ts";
import { parseNodeId, type FieldPath, type KindId, type NodeId, type NodeKind } from "../machine/machine.ts";
import type { Envelope, Line } from "../ports/timeline.ts";
import { valuesAt } from "./field-path.ts";
import type { Change } from "./payload-parts.ts";
import { wouldSayAfterEach } from "./visible.ts";
import type { Model, World } from "./world.ts";

export const ERASURE = "erasure" as KindId;
/** The class of decision a product gives a person who may erase somebody else (`Product.holds`). */
export const ERASES_OTHERS = "erase-others";
const nothing = (raw: unknown): boolean => raw !== null && typeof raw === "object" && Object.keys(raw).length === 0;

export const erasure: NodeKind<"absent" | "erased", { readonly by: string | null }, { erase: object }> = {
  id: ERASURE, source: "events", effects: none("no-outside-world"),
  // Its id names the person, so only whoever signed it reads it.
  visibility: { node: { who: "party", field: "by" as FieldPath }, history: { who: "party", field: "by" as FieldPath } },
  states: { absent: { stage: "absent" }, erased: { stage: "done", absorbing: true } },
  initial: { s: "absent", data: { by: null } },
  events: {
    erase: {
      class: "act", by: { who: "person" }, agent: "refuse", refuse_rule: "person-originates", why: "only a person erases a person's data",
      parse: (raw) => (nothing(raw) ? { ok: true, value: {} } : { ok: false, why: "a tombstone names the person and says nothing else" }),
    },
  },
  moves: [{ from: "absent", on: "erase", to: "erased" }],
  reduce: (_data, _event, _to, { by }) => ({ by: by.id }),
};

/** What only the lines still say of the nodes: whom each was sealed for last, and which hold a part nobody can read any more. */
export interface People { readonly people: ReadonlyMap<NodeId, string>; readonly wordless: ReadonlySet<NodeId> }

/** Everyone these lines erased. Pure. */
export const erasedIn = (lines: readonly Line[]): ReadonlySet<string> =>
  new Set(lines.flatMap(({ outcome, envelope }) => (outcome._tag === "moved" ? envelope.events.flatMap((e) => (e.kind === ERASURE ? [parseNodeId(e.node)!.key] : [])) : [])));

/**
 * Whom each event of an envelope is about, by what its node says once that event is in, or by what the node's lines were
 * sealed for when nothing it says is left. A later event that names another person does not change whom an earlier one
 * was about, and one that names the first person says it for those before it. Null where it is about nobody, and undefined where nobody can say. Pure.
 */
export const peopleOf = (model: Pick<Model, "kinds">, world: Pick<World, "own" | "at"> & Pick<People, "people">, e: Envelope, changes: readonly (Change | null)[]): readonly (string | null | undefined)[] => {
  const after = wouldSayAfterEach(model, world, e, changes);
  const personOf = (says: ReadonlyMap<string, unknown>, node: string, through: readonly string[]): string | null | undefined => {
    const kind = model.kinds.get(parseNodeId(node)?.kind as KindId), about = kind?.about;
    if (!about) return kind ? null : undefined;
    const [named] = valuesAt(says.get(node) ?? world.own.get(node as NodeId)?.data, "person" in about ? about.person : about.node), before = world.people.get(node as NodeId);
    if (typeof named !== "string" || named === "") return before;
    // A node nobody wrote yet, or that this model cannot read, is about nobody so far.
    return "person" in about ? named : through.includes(node) ? null : personOf(says, named, [...through, node]) ?? null;
  };
  return e.events.map(({ node }, i) => { for (const says of after.slice(i)) { const who = personOf(says, node, []); if (who !== undefined) return who; } return undefined; });
};
