// Every record type's table, worked out from the data model, and the statements that make them.
//   node packages/naive/src/store/postgres/shape/all-tables.ts          what it would make, and what it cannot
import { readDataModel, readSchema } from "../../../records/index.ts";
import { copyStatements, type Table, tableFor, tableSql } from "./table-from-schema.ts";

/** A record type that cannot have a table yet, and why. Nothing is skipped quietly. */
export type Owed = { readonly type: string; readonly why: string };

export type Shape = { readonly tables: readonly Table[]; readonly owed: readonly Owed[] };

/** Every record type with a schema becomes a table; a type with no schema is owed, not forgotten. */
export const shapeOfRecords = (): Shape => {
  const tables: Table[] = [];
  const owed: Owed[] = [];
  const taken = new Map<string, string>();
  for (const r of readDataModel().records) {
    if (!r.schema) { owed.push({ type: r.id, why: "the record type has no schema yet, so its columns are not decided" }); continue; }
    let schema: unknown;
    // The records module is the one place a schema is read, so this file stays free of the file system.
    try { schema = readSchema(r.schema.replace(/^.*\//, "")); }
    catch (e) { owed.push({ type: r.id, why: `its schema could not be read: ${(e as Error).message}` }); continue; }
    const t = tableFor(r.id, schema as never, (file) => { try { return readSchema(file.replace(/^.*\//, "")) as never; } catch { return undefined; } });
    const already = taken.get(t.name);
    if (already) { owed.push({ type: r.id, why: `its table would be called ${t.name}, which ${already} already takes` }); continue; }
    if (t.columns.length === 0) { owed.push({ type: r.id, why: "nothing in it is a column of its own, so a table would hold no more than the history does" }); continue; }
    taken.set(t.name, r.id);
    tables.push(t);
  }
  return { tables, owed };
};

/** The statements that make one table and its copy, in the order they must run. */
export const statementsFor = (t: Table, dated = false): readonly string[] => [tableSql(t, dated), ...copyStatements(t)];

if (import.meta.url === `file://${process.argv[1]}`) {
  const { tables, owed } = shapeOfRecords();
  const columns = tables.reduce((n, t) => n + t.columns.length, 0);
  const rest = tables.reduce((n, t) => n + t.inRest.length, 0);
  console.log(`${tables.length} record types become a table, with ${columns} columns of their own and ${rest} fields kept whole beside them.`);
  for (const o of owed) console.log(`owed  ${o.type}: ${o.why}`);
  console.log(`${owed.length} owed.`);
}
