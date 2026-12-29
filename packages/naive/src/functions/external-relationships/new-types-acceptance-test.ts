// The new record types new-types.ts proposes, on the repository as it is. Red until a person agrees them and they are built.
//   node packages/naive/src/functions/external-relationships/new-types-acceptance-test.ts
//
// A type is built when its data model entry and its whole schema are the ones agreed in new-types.json, so a field that is
// there by name with another shape fails; when each writer's element names it; and when the register's contents are closed.
// It does not run the work that writes a record: that is for each activity's own test.

import { readDataModel, readSchema } from "../../records/index.ts";
import { elements as riskElements } from "../risk-and-compliance/elements.ts";
import { elements } from "./elements.ts";
import { contentOf, expect, finish, missing, type Build } from "./new-types-for-tests.ts";
import { NEW_TYPES } from "./new-types.ts";

const repository: Build = {
  model: (id) => readDataModel().records.find((r) => r.id === id) ?? null,
  schema: (id) => { try { return readSchema(id); } catch { return undefined; } },
  writes: (activity) => {
    const e = [...elements, ...riskElements].find((x) => x.id === activity);
    // Declared by its author, or still proposed.
    const outputs: unknown = e && "value" in e.outputs ? e.outputs.value : e?.outputs;
    if (!Array.isArray(outputs)) return [];
    return (outputs as readonly { readonly record?: { readonly id: string; readonly owed?: string } }[]).flatMap((o) => o.record && o.record.owed === undefined ? [o.record.id] : []);
  },
  content: contentOf,
};
for (const t of NEW_TYPES) expect(`${t.id} is built as agreed, written by ${t.writers.join(", ")}, and closes ${t.closes.length} content${t.closes.length === 1 ? "" : "s"}`, missing(t, repository));
finish();
