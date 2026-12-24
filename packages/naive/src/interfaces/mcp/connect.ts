// The connection a person gives their AI: Naive's records and processes, over the Model Context Protocol.
// Run here, it reads the key from NAIVE_ACCESS and speaks as that person's AI over its input and output.
// packages/hosted-neon/src/connection.ts serves the same tools over HTTP, where each request brings its own key. It can read what they may read, and write drafts.
// It has no tool that approves anything, and the database refuses an approval through it as well.
//
//   NAIVE_ACCESS=<key> NAIVE_DATABASE_URL=<postgres url> node packages/naive/src/interfaces/mcp/connect.ts

import { NodeStdio } from "@effect/platform-node-shared";
import { PgClient } from "@effect/sql-pg";
import { Config, Context, Effect, Layer, Redacted, Schema } from "effect";
import { McpProtocol, McpServer, Tool, Toolkit } from "effect/ai";
import { Refused } from "../../core/effect/errors.ts";
import type { Program } from "../../engine/program/program.ts";
import * as SqlClient from "effect/sql/SqlClient";
import { nowIso } from "../../platform/clock.ts";
import { SourceReaderFake, SourceReaderLive } from "../../engine/program/sources.ts";
import { program as assessTheExternalEnvironment } from "../../functions/strategy/1.1-define-the-business-concept-and-long-term-vision/1.1.1-assess-the-external-environment/program.ts";
import { answer, next, write } from "../../store/postgres/process.ts";
import { Records, RecordsLive, type Session } from "../../store/postgres/records.ts";
import { readFileSync } from "node:fs";

/** Who a tool is called for. Known only once a request arrives, so every tool asks for it. */
export class Who extends Context.Service<Who, Session>()("naive/Who") {}

const PROCESSES = new Map([[assessTheExternalEnvironment.id, assessTheExternalEnvironment]]);
const ReadList = Schema.Array(Schema.Struct({ type: Schema.String, id: Schema.String, n: Schema.Int }));
const Value = Schema.Record(Schema.String, Schema.Unknown);
const tool = <const N extends string, P extends Schema.Struct.Fields>(name: N, description: string, fields: P) => Tool.make(name, { description, parameters: Schema.Struct(fields), success: Schema.String, failure: Schema.String, failureMode: "return", dependencies: [Who] });

const Tools = Toolkit.make(
  tool("read_records", "Read every record of one type that this person may see, such as competitor, icp, validation-problem or industry-anatomy. Each comes with its version number, who wrote it, whether a person approved it, and `shaken`: what beneath it has changed since it was written.", { type: Schema.String }),
  tool("next_step", "Go on with a process and learn what it needs next: records to write, a question to answer, a person to wait for, or nothing. 1.1.1 is Assess the external environment.", { process: Schema.String }),
  tool("write_records", "Hand in the records a writing step asked for. A record a person must approve is kept as a draft until they do.", { process: Schema.String, task: Schema.String, records: Schema.Array(Schema.Struct({ id: Schema.String, value: Value })) }),
  tool("answer_question", "Answer a question step, once for each record and version it lists.", { process: Schema.String, task: Schema.String, answers: Schema.Array(Schema.Struct({ id: Schema.String, n: Schema.Int, answer: Schema.String })) }),
  tool("change_record", "Propose a change to one record outside a process. `base` is the version you read, 0 for a new record. `reads` lists the versions it rests on.", { type: Schema.String, id: Schema.String, base: Schema.Int, value: Value, reads: ReadList }),
  tool("keep_document", "Keep a document exactly as it was sent or signed, with the record versions it was written from. Not for drafts.", { title: Schema.String, reader: Schema.String, body: Schema.String, reads: ReadList }),
);

const Handlers = Tools.toLayer(Effect.gen(function* () {
  const records = yield* Records;
  const all = yield* Effect.context<"naive/Records" | "naive/SourceReader" | SqlClient.SqlClient>();
  const told = <A, E extends { readonly message: string }>(work: Effect.Effect<A, E, "naive/Records" | "naive/SourceReader" | SqlClient.SqlClient>) => work.pipe(Effect.provideContext(all), Effect.map((a) => JSON.stringify(a, null, 1)), Effect.mapError((e) => e.message));
  const the = (id: string): Effect.Effect<Program, Refused> => { const p = PROCESSES.get(id); return p ? Effect.succeed(p) : Effect.fail(new Refused({ rule: "no-process", message: `no process ${id}; there is ${[...PROCESSES.keys()].join(", ")}` })); };
  const today = () => nowIso().slice(0, 10);
  const asked = <A, E extends { readonly message: string }>(work: (_me: Session) => Effect.Effect<A, E, "naive/Records" | "naive/SourceReader" | SqlClient.SqlClient>) => Effect.flatMap(Who, (me) => told(work(me)));
  return Tools.of({
    read_records: ({ type }) => asked((me) => records.list(me, type)),
    next_step: ({ process }) => asked((me) => the(process).pipe(Effect.flatMap((p) => next(p, me, today())))),
    write_records: ({ process, task, records: given }) => asked((me) => the(process).pipe(Effect.flatMap((p) => write(p, me, today(), task, given)))),
    answer_question: ({ process, task, answers }) => asked((me) => the(process).pipe(Effect.flatMap((p) => answer(p, me, task, answers)))),
    change_record: (to) => asked((me) => records.change(me, to)),
    keep_document: (doc) => asked((me) => records.file(me, doc)),
  });
}));
/** The tools, ready to register on any MCP server that can say who is asking. */
export const NaiveTools = McpServer.toolkit(Tools).pipe(Layer.provide(Handlers));
export const about = { name: "naive", version: "0.1.0", instructions: "Naive keeps this business's records. Read them before you say anything about the business, and quote what they hold." } as const;

/** Pages come from the web, or from a saved map of pages when NAIVE_PAGES names one. */
export const Pages = Layer.unwrap(Config.String("NAIVE_PAGES").pipe(Config.withDefault(""), Effect.map((f) => (f ? SourceReaderFake(JSON.parse(readFileSync(f, "utf8"))) : SourceReaderLive))));
const Database = PgClient.layerConfig({ url: Config.Redacted("NAIVE_DATABASE_URL") });

/** Here one process speaks for one person, so the key is looked up once and stands for every request. */
const OneKey = Layer.unwrap(Effect.gen(function* () {
  const me = yield* (yield* Records).connect(Redacted.value(yield* Config.Redacted("NAIVE_ACCESS")));
  return McpServer.middleware<{ provides: Who }>()((work) => Effect.provideService(work, Who, me)).layer;
}));

if (import.meta.url === `file://${process.argv[1]}`) {
  await Effect.runPromise(Layer.launch(McpServer.layerStdio({
    ...about, protocols: [McpProtocol.v2025_11_25, McpProtocol.v2025_06_18, McpProtocol.v2025_03_26],
    registrations: NaiveTools.pipe(Layer.provide(OneKey)),
  }).pipe(Layer.provide(NodeStdio.layer), Layer.provide(RecordsLive), Layer.provide(Pages), Layer.provideMerge(Database))) as Effect.Effect<never>);
}
