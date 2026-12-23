// Every reference between record types names the field that holds it, and a reader reads the record there. A field no
// record has reads as nothing, with no error, so the reference is never followed. Pure.
import { schemaHasPath } from "../core/field-path.ts";

/** A record type, as far as its references go. */
interface Referring { readonly id: string; readonly refs?: readonly { readonly field: string; readonly to: string }[] }

/** What is wrong with where the references are, one sentence each. `schemaOf` is a type's JSON schema, or null when it has none. */
export const misplaced = <T extends Referring>(records: Iterable<T>, schemaOf: (record: T) => unknown): readonly string[] =>
  [...records].flatMap((r) => {
    const schema = r.refs?.length ? schemaOf(r) : null;
    return schema === null ? [] : r.refs!.filter((ref) => !schemaHasPath(schema, ref.field)).map((ref) =>
      `${r.id}.${ref.field}: its schema has no such field, so the reference to ${ref.to} is never read. A field of every item of a list is written list[].field`);
  });
