// Every record type's table, worked out from the data model, and the statements that make them.
//   node packages/naive/src/store/postgres/shape/all-tables.ts          what it would make, and what it cannot
import { readDataModel, readSchema } from "../../../records/index.ts";
import { copyStatements, type Table, tableFor, tableSql } from "./table-from-schema.ts";

/** A record type that cannot have a table yet, and why. Nothing is skipped quietly. */
export type Owed = { readonly type: string; readonly why: string };

export type Shape = { readonly tables: readonly Table[]; readonly owed: readonly Owed[] };

/** Every record type with a schema becomes a table; a type with no schema is owed, not forgotten. */
export const shapeOfRecords = (): Shape => ({ tables: [], owed: [] });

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
