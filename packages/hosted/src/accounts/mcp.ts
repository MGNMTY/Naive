// The platform's own MCP endpoint. An assistant that connects here is the same person as on the command line, and nothing is
// typed: the passkey lets it in, and says until when. It reads what its person may read, and writes nothing, because it
// holds no key of theirs: every write waits for a way to ask the person each time (not built).
//
// This Worker does not decide what an assistant may see. It passes on what the passkey answered and the assistant's own
// token, and each box checks both (packages/naive/src/interfaces/hosted/reader.ts).
import { requireMcpAuth } from "@better-auth/mcp";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { Data, Effect, Option, Schema } from "effect";
import { ReadingStatement, Assertion } from "../../../naive/src/interfaces/hosted/approval.ts";
import type { LetIn } from "../../../naive/src/interfaces/hosted/reader.ts";
import { Boxes } from "../boxes.ts";
import { Accounts, Platform } from "./accounts.ts";
import { Rows } from "./rows.ts";
import { MCP_PATH } from "./settings.ts";

/** An assistant is told why it gets nothing, in a sentence it can pass on. */
class NotRead extends Data.TaggedError("NotRead")<{ readonly message: string }> {}

const Kept = Schema.Struct({ statement: Schema.fromJsonString(ReadingStatement), assertion: Schema.fromJsonString(Assertion) });
const RecordAnswer = Schema.Struct({ record: Schema.Struct({ value: Schema.Record(Schema.String, Schema.Unknown) }) });
const Ventures = Schema.Struct({ ventures: Schema.optionalKey(Schema.Array(Schema.Struct({ venture: Schema.String }))) });
const Refusal = Schema.Struct({ refused: Schema.String, message: Schema.String });

/** The reads of one assistant, for one person. */
const reads = Effect.fnUntraced(function* (account: string, letIn: LetIn) {
  const boxes = yield* Boxes;
  const down = new NotRead({ message: "Naive could not reach that just now. Try again in a minute." });
  const space = yield* boxes.spaceOf(account).pipe(Effect.mapError(() => down));
  if (space === null) return yield* new NotRead({ message: "This person has no space on Naive yet. They finish naive sign-up in their command line first." });
  const read = Effect.fnUntraced(function* (box: string, path: string) {
    const { status, body } = yield* boxes.read(box, `records/${path}`, letIn).pipe(Effect.mapError(() => down));
    if (status === 200) return body;
    return yield* Schema.decodeUnknownEffect(Refusal)(body).pipe(Effect.mapError(() => down), Effect.flatMap(({ refused, message }) => Effect.fail(new NotRead({ message: `${refused}: ${message}` }))));
  });
  const valueOf = (box: string, path: string) => read(box, path).pipe(Effect.flatMap(Schema.decodeUnknownEffect(RecordAnswer)), Effect.map(({ record }) => record.value), Effect.catchTag("SchemaError", () => Effect.fail(down)));
  return {
    whoAmI: valueOf(space.box, `founder-private/${space.person}`).pipe(Effect.map(({ name, country, time_zone }) => ({ account, person: space.person, space: space.box, name, country, time_zone }))),
    organizations: Effect.gen(function* () {
      const { ventures = [] } = yield* valueOf(space.box, `workspace-founder/${space.person}`).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Ventures)), Effect.catchTag("SchemaError", () => Effect.fail(down)));
      // One whose founding was cut short is listed by its id, with why nothing can be read of it.
      return yield* Effect.forEach(ventures, ({ venture: box }) => valueOf(box, `venture/${box}`).pipe(Effect.map(({ name, phase }) => ({ box, name, phase })), Effect.catch((e) => Effect.succeed({ box, not_read: e.message }))), { concurrency: 5 });
    }),
    record: ({ type, id, box }: { type: string; id?: string | undefined; box?: string | undefined }) => read(box ?? space.box, id === undefined ? encodeURIComponent(type) : `${encodeURIComponent(type)}/${encodeURIComponent(id)}`),
  };
});

const RecordQuery = Schema.toStandardSchemaV1(Schema.toStandardJSONSchemaV1(Schema.Struct({
  type: Schema.String.annotate({ description: "The record's type, such as venture, founder or founder-private." }),
  id: Schema.optionalKey(Schema.String.annotate({ description: "The record's id. Without one, every record of the type is listed." })),
  box: Schema.optionalKey(Schema.String.annotate({ description: "The box to read in, as my_organizations names it. Without one, the person's own space." })),
})));

/**
 * Answers one MCP request. The token is checked by Better Auth (signature, issuer, audience, expiry, scope), and then
 * the session it came from is looked up, because a signed token alone would outlive a sign-out by up to 15 minutes.
 */
export const answerMcp = Effect.fn("hosted/mcp")(function* (request: Request) {
  const { auth, site } = yield* Platform, accounts = yield* Accounts, rows = yield* Rows;
  const run = Effect.runPromiseWith(yield* Effect.context<Boxes>());
  const resource = `${site.origin}${MCP_PATH}`;
  const signedOut = () => new Response(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "signed out" } }), {
    status: 401,
    headers: { "content-type": "application/json", "www-authenticate": `Bearer error="invalid_token", error_description="signed out", resource_metadata="${site.origin}/.well-known/oauth-protected-resource${MCP_PATH}"` },
  });
  /** What the person approved for this assistant, while the sign-in it belongs to stands. */
  const letIn = Effect.fnUntraced(function* (session: string, client: string, account: string) {
    if (!(yield* accounts.stands(session, account))) return Option.none<LetIn>();
    const row = yield* rows.first(`select "statement", "assertion" from "letIn" where "session" = ? and "client" = ?`, session, client);
    const token = (request.headers.get("authorization") ?? "").replace(/^Bearer /i, "");
    return Option.map(Schema.decodeUnknownOption(Kept)(row), (kept) => ({ ...kept, token }));
  });
  const guarded = requireMcpAuth(auth, (inner, claims) => {
    const { sub, sid, azp } = claims as Readonly<Record<string, unknown>>;
    if (typeof sub !== "string" || sub === "" || typeof sid !== "string" || typeof azp !== "string") return signedOut();
    return run(letIn(sid, azp, sub).pipe(Effect.orElseSucceed(() => Option.none<LetIn>()))).then(Option.match({
      onNone: signedOut,
      onSome: (shown) => {
        const says = <A>(ask: (r: Effect.Success<ReturnType<typeof reads>>) => Effect.Effect<A, NotRead>) => run(reads(sub, shown).pipe(
          Effect.flatMap(ask),
          Effect.map((said) => ({ content: [{ type: "text" as const, text: JSON.stringify(said) }] })),
          Effect.catch((e) => Effect.succeed({ isError: true, content: [{ type: "text" as const, text: e.message }] })),
        ));
        return createMcpHandler(() => {
          const server = new McpServer({ name: "naive", version: "1.0.0" }), annotations = { readOnlyHint: true };
          server.registerTool("who_am_i", { description: "Says who is signed in to Naive here: the account, and the person's name, country and time zone, read from their own space.", annotations }, () => says((r) => r.whoAmI));
          server.registerTool("my_organizations", { description: "Lists the person's organizations on Naive, each with the id of its box, its name and its phase.", annotations }, () => says((r) => r.organizations));
          server.registerTool("read_record", { description: "Reads one record, or every record of a type, in the person's own space or in one of their organizations.", annotations, inputSchema: RecordQuery }, (query) => says((r) => r.record(query)));
          return server;
        }).fetch(inner);
      },
    }));
  }, { resource, requiredScopes: ["me:read"] });
  return yield* Effect.promise(() => guarded(request));
});
