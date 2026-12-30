// What a new thread loads on this machine, against what the work here needs (item 11).
//
//   node packages/daedalus/src/done/thread-load.ts [--sent <file>]
//
// It starts a real session in the folder that holds this repository, as a hosted thread does, and gives it a model address
// on this machine that keeps the request and refuses it. So it reads the words a model would be sent, asks no model and
// costs nothing. --sent reads a request saved earlier. It exits 2 where Claude Code is not installed, such as in CI.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { dirname, join, resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import { describe, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { repository } from "../where.ts";

/** What the work is done with (Torian, 2026-12-25 21:20Z): pstack, Daedalus and what a task needs. */
const PLUGINS: readonly string[] = ["pstack", "daedalus"];
/** Account skills that must be off: old copies of Daedalus's own, and two written for other work. The rest may stay. */
const OLD: readonly string[] = [
  "reference-placement", "scholastic-disputation", "concept-family", "master-build", "master-design", "state-machines-and-effect", "runtime-view",
  "decision-record", "gap-hunt", "ip-protection", "first-principles-engineer",
].map((s) => `anthropic-skills:${s}`);

export interface Load { readonly skills: readonly string[]; readonly instructions: readonly string[] }

const Text = Schema.Struct({ text: Schema.String });
const Block = Schema.Union([Text, Schema.Struct({ content: Schema.Union([Schema.String, Schema.Array(Schema.Unknown)]) }), Schema.Unknown]);
const Blocks = Schema.Union([Schema.String, Schema.Array(Block)]);
const Request = Schema.fromJsonString(Schema.Struct({ system: Schema.optionalKey(Blocks), messages: Schema.Array(Schema.Struct({ content: Blocks })) }));

const wordsOf = (blocks: typeof Blocks.Type): string => typeof blocks === "string" ? blocks
  : blocks.map((b) => (Schema.is(Text)(b) ? b.text : "")).join("\n");

/** The skills listed and the instruction files included in the words sent to a model. Pure. */
export function loadOf(words: string): Load {
  const listed = /following skills are available[^\n]*\n([\s\S]*?)(?=<\/system-reminder>|$)/.exec(words)?.[1] ?? "";
  return {
    skills: [...listed.matchAll(/^- ([\w.-]+(?::[\w.-]+)?)(?::\s|$)/gm)].map((m) => m[1]!),
    instructions: [...words.matchAll(/^Contents of (\S+) \(/gm)].map((m) => m[1]!),
  };
}

/** What is loaded and not needed: a skill of another plugin, an account skill named above, and instructions from outside this
 *  repository and the person's own file. A skill with no prefix is built in or a repository's own. Pure. */
export function extraOf(load: Load, root: string, home: string): Load {
  return {
    skills: load.skills.filter((s) => OLD.includes(s) || (s.includes(":") && ![...PLUGINS, "anthropic-skills"].includes(s.split(":")[0]!))),
    instructions: load.instructions.filter((f) => f !== join(home, ".claude/CLAUDE.md") && !f.startsWith(`${root}/`)),
  };
}

const cannot = (e: Parameters<typeof describe>[0]) => new CannotRun({ message: describe(e) });

/** A model address on this machine: it keeps each request's body and refuses it. */
const standIn = Effect.acquireRelease(
  Effect.callback<{ readonly port: number; readonly kept: string[]; readonly close: () => void }, CannotRun>((resume) => {
    const kept: string[] = [];
    const server = createServer((req, res) => {
      const chunks: Buffer[] = [];
      req.on("data", (c: Buffer) => chunks.push(c)).on("end", () => {
        const body = Buffer.concat(chunks);
        if (req.url?.startsWith("/v1/messages") && !req.url.includes("count_tokens")) kept.push((req.headers["content-encoding"] === "gzip" ? gunzipSync(body) : body).toString("utf8"));
        res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "a stand-in" } }));
      });
    });
    server.on("error", (e) => resume(Effect.fail(new CannotRun({ message: `no stand-in model address: ${e.message}` }))));
    server.listen(0, "127.0.0.1", () => resume(Effect.succeed({ port: (server.address() as AddressInfo).port, kept, close: () => server.close() })));
  }),
  (s) => Effect.sync(s.close),
);

/** The repositories a hosted thread is given: this one and those beside it. */
const reposOf = Effect.fnUntraced(function* (root: string) {
  const fs = yield* Files;
  const up = dirname(root);
  const folders = (yield* fs.listEntries(up).pipe(Effect.mapError(cannot))).filter((e) => e.isDirectory).map((e) => join(up, e.name));
  return yield* Effect.filter(folders, (f) => fs.exists(join(f, ".git")));
});

/** The words a new thread sends first. */
const sentBy = Effect.fnUntraced(function* (root: string) {
  const model = yield* standIn;
  const { env } = process;
  yield* runProcess({
    feature: "thread load", command: "claude", cwd: dirname(root), replaceEnv: true,
    args: ["-p", "hi", "--output-format", "stream-json", "--verbose", "--strict-mcp-config", "--mcp-config", "{\"mcpServers\":{}}", "--add-dir", ...(yield* reposOf(root))],
    // Only what a thread starts with: this session's own settings would hide what a new one loads.
    env: {
      PATH: env["PATH"], HOME: env["HOME"], HTTPS_PROXY: env["HTTPS_PROXY"], NODE_EXTRA_CA_CERTS: env["NODE_EXTRA_CA_CERTS"], SSL_CERT_FILE: env["SSL_CERT_FILE"],
      CLAUDE_CODE_ACCOUNT_UUID: env["CLAUDE_CODE_ACCOUNT_UUID"], CLAUDE_CODE_ORGANIZATION_UUID: env["CLAUDE_CODE_ORGANIZATION_UUID"],
      NO_PROXY: "127.0.0.1", ANTHROPIC_BASE_URL: `http://127.0.0.1:${model.port}`, ANTHROPIC_API_KEY: "a-stand-in", IS_SANDBOX: "1",
      CLAUDE_CODE_REMOTE: "true", CLAUDE_CODE_SYNC_SKILLS: "1", CLAUDE_CODE_SYNC_PLUGINS: "1", CLAUDE_CODE_ADDITIONAL_DIRECTORIES_CLAUDE_MD: "1",
    },
  }).pipe(Effect.mapError(cannot));
  const longest = [...model.kept].sort((a, b) => b.length - a.length)[0];
  return longest ?? (yield* new CannotRun({ message: "the session sent nothing to a model" }));
}, Effect.scoped);

if (import.meta.url === startedAs()) {
  const at = process.argv.indexOf("--sent");
  const saved = at > 0 ? process.argv[at + 1] : undefined;
  const root = resolve(repository());
  await runMain(Effect.gen(function* () {
    const fs = yield* Files;
    const sent = saved !== undefined ? yield* fs.readText(resolve(saved)).pipe(Effect.mapError(cannot)) : yield* sentBy(root);
    const request = yield* Schema.decodeUnknownEffect(Request)(sent).pipe(Effect.mapError((e) => new CannotRun({ message: `what the session sent does not read: ${e.message}` })));
    const load = loadOf([request.system ?? "", ...request.messages.map((m) => m.content)].map(wordsOf).join("\n"));
    if (load.skills.length === 0) return yield* new CannotRun({ message: "the session listed no skills, so there is nothing to judge" });
    const extra = extraOf(load, root, process.env["HOME"] ?? "/root");
    for (const s of extra.skills) console.log(`extra  skill ${s}`);
    for (const f of extra.instructions) console.log(`extra  instructions ${f}`);
    if (extra.skills.some((s) => OLD.includes(s))) console.log("the account needs its old Daedalus copies and two skills for other work turned off, from Torian");
    const clean = extra.skills.length + extra.instructions.length === 0;
    // A hosted thread is given the account's own skills by the service that starts it, and a session started here is not.
    if (clean && !load.skills.some((s) => s.startsWith("anthropic-skills:"))) return yield* new CannotRun({ message: "nothing extra from the plugins, but this session was not shown the account's own skills: give what a hosted thread was sent with --sent" });
    console.log(`a new thread loads ${load.skills.length} skills and ${load.instructions.length} instruction files, ${clean ? "nothing extra" : `${extra.skills.length} skills and ${extra.instructions.length} files of them extra`}`);
    process.exitCode = clean ? 0 : 1;
  }));
}
