// Compares the words of Torian's that a decision record quotes with the messages they come from (EE-661), so nobody
// has to confirm them by hand. The verifier cannot read that chat. A second Claude can: it opens the messages, and this
// script does the comparing.
//
//   node packages/daedalus/scripts/ship/quotes.ts ids --base <ref>       the messages the changed records cite, one id per line, and no quote
//   node packages/daedalus/scripts/ship/quotes.ts compare --base <ref> --messages <file.json> --session <session id>
//
// The second Claude asks for `ids` first, saves those messages as `{ "messages": [{ "id", "author", "body" }] }` and
// only then runs `compare`, so it never copies a quote out of the record it checks. `compare` prints the comment to post
// on the pull request. Its first line is `QUOTES PASS <sha>` or `QUOTES FAIL <sha>`, which .github/workflows/verifier.yml
// turns into the `quotes` status. The comment holds ids and verdicts, and no text of the chat.

import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { readJson } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";

/** What this check reads of a decision record. */
export const QuotingRecord = Schema.Struct({ id: Schema.NonEmptyString, decision: Schema.String, why: Schema.String });
export type QuotingRecord = typeof QuotingRecord.Type;

/** One message as the project's tools give it. `user` is a person, `agent` is a Claude. */
export const Message = Schema.Struct({ id: Schema.NonEmptyString, author: Schema.Literals(["user", "agent"]), body: Schema.String });
export type Message = typeof Message.Type;
export const Messages = Schema.Struct({ messages: Schema.Array(Message) });

/** One record's result: how many quotes were found in which messages, which cited messages it quotes nothing from, and what is wrong. */
export interface Compared { readonly record: string; readonly quotes: number; readonly messages: readonly string[]; readonly unquoted: readonly string[]; readonly wrong: readonly string[] }

/** The message ids a record cites, each once, in the order they stand. Pure. */
export function cited(record: QuotingRecord): string[] {
  return [...new Set(`${record.decision}\n${record.why}`.match(/cmsg_[0-9A-Za-z]+/g) ?? [])];
}

/** The text between each pair of double quotes in a record. Pure. */
export function quotesOf(record: QuotingRecord): string[] {
  return [record.decision, record.why].flatMap((text) => [...text.matchAll(/"([^"]*)"/g)].map((m) => m[1]!));
}

/** A text as a reader sees it: no Markdown bold, code marks or link targets, one kind of quote mark, single spaces. Pure. */
export function asRead(text: string): string {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/\*\*|`/g, "")
    .replace(/["\u201c\u201d\u2018\u2019]/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Holds one record's quotes against the messages it cites. Pure. */
export function compare(record: QuotingRecord, messages: ReadonlyMap<string, Message>): Compared {
  const ids = cited(record), quotes = quotesOf(record);
  const opened = ids.flatMap((id) => messages.get(id) ?? []);
  const holds = (m: Message, quote: string): boolean => asRead(quote) !== "" && asRead(m.body).includes(asRead(quote));
  const wrong = [
    ...(quotes.some((q) => /^[\s,.;:?!]|\s$/.test(q)) ? ["a quote holds double quotes of its own, so part of it was not compared: write those as single ones"] : []),
    ...ids.filter((id) => !messages.has(id)).map((id) => `${id} was not opened`),
    ...quotes.filter((q) => !opened.some((m) => holds(m, q))).map((q) => `no message it cites holds the words "${q}"`),
    ...(opened.some((m) => m.author === "user" && quotes.some((q) => holds(m, q))) ? [] : ["it quotes no words a person wrote"]),
  ];
  const quoted = ids.filter((id) => opened.some((m) => m.id === id && quotes.some((q) => holds(m, q))));
  return { record: record.id, quotes: quotes.length, messages: quoted, unquoted: ids.filter((id) => messages.has(id) && !quoted.includes(id)), wrong };
}

/** The comment to post. A change with no decision record has nothing to compare, which is not a pass. Pure. */
export function comment(head: string, session: string, results: readonly Compared[]): string {
  const pass = results.length > 0 && results.every((r) => r.wrong.length === 0);
  return [
    `QUOTES ${pass ? "PASS" : "FAIL"} ${head}`,
    "",
    ...(results.length ? [] : ["- This change adds or edits no decision record, so there is nothing to compare."]),
    ...results.flatMap((r) => r.wrong.length
      ? r.wrong.map((w) => `- ${r.record}: ${w}`)
      : [`- ${r.record}: ${r.quotes} ${r.quotes === 1 ? "quote" : "quotes"}, word for word in ${r.messages.join(", ")}`]),
    ...results.flatMap((r) => r.unquoted.map((id) => `- ${r.record}: cites ${id} and quotes nothing from it, so that message was not compared`)),
    "",
    `Claude opened the messages in session ${session}, which wrote none of this change's commits. Code compared the words (EE-661).`,
    "",
    "---",
    "_Generated by [Claude Code](https://claude.ai/code)_",
  ].join("\n");
}

/** Whether a session wrote one of the commits, by their `Claude-Session:` trailers. Pure. */
export function wrote(session: string, commits: string): boolean {
  return [...commits.matchAll(/^Claude-Session:.*?(session_\w+)\s*$/gm)].some((m) => m[1] === session);
}

const git = Effect.fn("quotes.git")(function* (args: readonly string[]) {
  const r = yield* runProcess({ feature: "quotes", command: "git", args, cwd: process.cwd() });
  if (r.status !== 0) return yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  return r.stdout.trim();
});

/** The decision records the change adds or edits, as the head holds them. */
export const changedRecords = Effect.fn("quotes.changedRecords")(function* (base: string) {
  const paths = yield* git(["diff", "--name-only", "--diff-filter=d", `${base}...HEAD`, "--", "docs/decisions/"]);
  return yield* Effect.forEach(paths.split("\n").filter((p) => /\/EE-\d+\.json$/.test(p)), (path) => git(["show", `HEAD:${path}`]).pipe(
    Effect.flatMap(Schema.decodeUnknownEffect(Schema.fromJsonString(QuotingRecord))),
    Effect.mapError((e) => new CannotRun({ message: `${path}: ${e.message}` })),
  ));
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const need = (name: string) => {
    const value = args[args.indexOf(name) + 1];
    return args.includes(name) && value ? Effect.succeed(value) : Effect.fail(new CannotRun({ message: `${name} is missing` }));
  };
  await runMain(Effect.gen(function* () {
    const base = yield* need("--base");
    const records = yield* changedRecords(base);
    if (args[0] === "ids") { console.log([...new Set(records.flatMap(cited))].join("\n")); return; }
    if (args[0] !== "compare") return yield* new CannotRun({ message: "say ids or compare" });
    const session = yield* need("--session");
    if (!/^session_\w+$/.test(session)) return yield* new CannotRun({ message: `${session} is not a session id, such as session_01Ab` });
    if (wrote(session, yield* git(["log", "--format=%B", `${base}..HEAD`]))) {
      return yield* new CannotRun({ message: `${session} wrote a commit of this change, and another session has to compare its quotes (EE-661)` });
    }
    const file = yield* need("--messages");
    const { messages } = yield* readJson(file).pipe(
      Effect.flatMap(Schema.decodeUnknownEffect(Messages)),
      Effect.mapError((e) => new CannotRun({ message: `${file}: ${e.message}` })),
    );
    const opened = new Map(messages.map((m) => [m.id, m]));
    const text = comment(yield* git(["rev-parse", "HEAD"]), session, records.map((r) => compare(r, opened)));
    console.log(text);
    if (text.startsWith("QUOTES FAIL")) process.exitCode = 1;
  }));
}
