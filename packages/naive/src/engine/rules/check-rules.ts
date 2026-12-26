// Checks a file of rules for whoever wrote it: says everything that is wrong with it, or what it finds in the records it is given.
//
//   node packages/naive/src/engine/rules/check-rules.ts <rules.ttl> [<records.json>]
//
// The records are { "links": { "<type>.<field>": "<type>" }, "records": [{ "type", "id", "fields": {} }] }. Nothing is written.
// Exit 0: nothing is wrong. 1: Naive does not run the rules, or a record breaks one that must hold. 2: it could not be checked.
import { Console, Effect, Schema } from "effect";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { VentureFs } from "../../core/effect/fs.ts";
import { describe, runMain } from "../../core/effect/run.ts";
import { check } from "./check.ts";
import { readRules } from "./rules.ts";

const USAGE = "usage: node packages/naive/src/engine/rules/check-rules.ts <rules.ttl> [<records.json>]";
const Given = Schema.Struct({
  links: Schema.Record(Schema.String, Schema.String),
  records: Schema.Array(Schema.Struct({ type: Schema.String, id: Schema.String, fields: Schema.Record(Schema.String, Schema.NullOr(Schema.Union([Schema.String, Schema.Number, Schema.Boolean]))) })),
});

if (import.meta.url === `file://${process.argv[1]}`) {
  await runMain(Effect.gen(function* () {
    const [file, records] = process.argv.slice(2), fs = yield* VentureFs;
    if (!file) return yield* new CannotRun({ message: USAGE });
    const read = (path: string) => fs.readText(path).pipe(Effect.mapError((e) => new CannotRun({ message: describe(e), cause: e })));
    const rules = yield* readRules(yield* read(file)).pipe(Effect.mapError((e) => new Refused({ rule: "rules Naive runs", message: e.message })));
    yield* Console.log(`Naive runs these rules. They read ${Object.entries(rules.asks).map(([type, fields]) => `${type} (${fields.join(", ") || "no field"})`).join(", ")}.`);
    if (!records) return;
    const given = yield* Schema.decodeUnknownEffect(Schema.fromJsonString(Given))(yield* read(records)).pipe(Effect.mapError((e) => new CannotRun({ message: `${records} does not hold records: ${e.message}`, cause: e })));
    const found = yield* check(rules, given.records, given.links).pipe(Effect.mapError((e) => new CannotRun({ message: e.message, cause: e })));
    yield* Console.log(`\n${found.length === 0 ? "Nothing is wrong" : `${found.length} found`} in ${given.records.length} records.`);
    for (const f of found) yield* Console.log(`${f.must ? "mend" : "note"}  ${f.record}: ${f.says} (${f.rule})`);
    if (found.some((f) => f.must)) process.exitCode = 1;
  }));
}
