// What a record type's schema says about one of its fields, for code that settles a value itself.
import type { RecordHandle } from "../../records/record-type.ts";
import { registryOf, type Json } from "../../records/validate.ts";
import { type Node, stepsIn } from "./samples.ts";

const registry = registryOf();
const pointed = (s: Node, file: string): readonly [Node, string] => {
  if (typeof s["$ref"] !== "string") return [s, file];
  const [name, inside] = s["$ref"].split("#") as [string, string | undefined], home = name || file;
  let at = registry.get(home) as unknown as Node;
  for (const k of (inside ?? "").split("/").filter(Boolean)) at = at[k] as Node;
  return pointed(at, home);
};

/** The schema of one field of a type, by its path, and the file it is written in. */
const placedAt = (record: RecordHandle, path: string): readonly [Node, string] | null => {
  const inside = (given: Node, home: string, steps: readonly string[]): readonly [Node, string] | null => {
    const [s, file] = pointed(given, home), [k, ...more] = steps;
    if (k === undefined) return [s, file];
    const props = s["properties"] as Record<string, Node> | undefined;
    if (props?.[k]) return inside(props[k], file, more);
    if (s["items"]) return inside(s["items"] as Node, file, steps);
    for (const x of [...((s["oneOf"] ?? []) as Node[]), ...((s["anyOf"] ?? []) as Node[]), ...((s["allOf"] ?? []) as Node[])]) { const found = inside(x, file, steps); if (found) return found; }
    return null;
  };
  const file = record.schema.replace(/^.*\//, "");
  return inside(registry.get(file) as unknown as Node, file, stepsIn(path).filter((k) => k !== ""));
};
/** The schema of one field of a type, by its path. An empty one where the schema does not say. */
export const nodeAt = (record: RecordHandle, path: string): Node => placedAt(record, path)?.[0] ?? {};
/** The fields a line of a list can't be kept without. */
export const requiredInLine = (record: RecordHandle, list: string): readonly string[] => {
  const at = placedAt(record, list);
  return at?.[0]["items"] ? (pointed(at[0]["items"] as Node, at[1])[0]["required"] ?? []) as readonly string[] : [];
};
/** The first word of the list a field takes, which for a state is the one a new record starts in. */
export const firstOf = (record: RecordHandle, path: string): Json | undefined => { const list = nodeAt(record, path)["enum"]; return Array.isArray(list) ? list[0] as Json : undefined; };
/** The fields a record of the type can't be kept without. */
export const requiredOf = (record: RecordHandle): readonly string[] => (nodeAt(record, "")["required"] ?? []) as readonly string[];
