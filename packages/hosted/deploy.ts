#!/usr/bin/env node
// Publishes the platform to Cloudflare. By itself it changes nothing: it prints every single thing it would make.
//
//   node packages/hosted/deploy.ts            the plan. It starts no program and needs no account
//   node packages/hosted/deploy.ts --apply    looks at the account, makes what is missing, and publishes
//
// Every name comes from wrangler.jsonc. Run by the owner of the account on their own terminal, signed in with
// `npx wrangler@4.177.0 login`. Run again after a failure: it goes on where it stopped. It deletes nothing, and it never
// sets a secret the Worker already has.
//
// The secrets are made in this process and go to Cloudflare through a pipe. One is shown, once: KEYS_MASTER, which opens
// every box and which Cloudflare never gives back. It is shown on the terminal's second screen, and nothing is published
// until the owner pastes it back from where they keep it. ADDRESS_KEY is made from it, because without that key no address
// finds its account again. The other two only sign people out when they are lost.
import { createHash, hkdfSync, randomBytes } from "node:crypto";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { Context, Effect, Redacted } from "effect";
import { CannotRun, Refused } from "../kernel/src/ports/errors.ts";
import { Files } from "../kernel/src/ports/fs.ts";
import { type ProcessRun, runProcess } from "../kernel/src/ports/process.ts";
import { runMain } from "../kernel/src/ports/run.ts";
import { buildWorker, SETTINGS } from "./local/build.ts";
import { MIGRATIONS } from "./local/migrations.ts";
import { localKeys } from "./local/secrets.ts";

/** The person who owns the account, at their own terminal. */
export type OwnerShape = {
  /** Whether a person sits at a real terminal, both to read and to type. */
  readonly present: boolean;
  readonly say: (line: string) => Effect.Effect<void>;
  /** Shows a secret on the terminal's second screen until they press Enter. It is not in what the terminal scrolls back to. */
  readonly shows: (secret: string, words: string) => Effect.Effect<void, CannotRun>;
  /** Asks for one line, which is not shown as it is typed. */
  readonly asks: (question: string) => Effect.Effect<string, CannotRun>;
};
export class Owner extends Context.Service<Owner, OwnerShape>()("hosted/Owner") {}

/** The Worker that is published: `main` in wrangler.jsonc. */
const LIVE = new URL("./src/worker.ts", import.meta.url);
const DATABASE = SETTINGS.d1_databases[0];
const KEYS_SPACE = "naive-box-keys";
const ADDRESS = SETTINGS.routes[0].pattern;
const WRANGLER = "wrangler@4.177.0";
/** Its name in the key namespace ends in a digest of KEYS_MASTER, so a key pasted later can be told from a wrong one. */
const CHECK = "master-check/";
const checkOf = (master: Redacted.Redacted<string>): string => `${CHECK}${createHash("sha256").update(`naive master check ${Redacted.value(master)}`).digest("hex")}`;
const addressKeyOf = (master: Redacted.Redacted<string>): Redacted.Redacted<string> =>
  Redacted.make(Buffer.from(hkdfSync("sha256", Buffer.from(Redacted.value(master), "base64"), "", "naive address key", 32)).toString("base64url"));

/** What the account holds of what the platform needs. */
type Found = { readonly database?: string; readonly buckets: readonly string[]; readonly space?: string; readonly secrets?: readonly string[] };
const NOTHING: Found = { buckets: [] };

/** One wrangler command, and what it makes in words. */
type Step = { readonly makes: string; readonly command: readonly string[] };
const stores = (found: Found): readonly Step[] => [
  ...(found.database ? [] : [{ makes: `D1 database ${DATABASE.database_name}, kept in the European Union: the accounts`, command: ["d1", "create", DATABASE.database_name, "--jurisdiction", "eu"] }]),
  ...SETTINGS.r2_buckets.filter((b) => !found.buckets.includes(b.bucket_name)).map((b) => ({ makes: `R2 bucket ${b.bucket_name}, kept in "${b.jurisdiction}": the boxes' lines, encrypted. Its region can never change`, command: ["r2", "bucket", "create", b.bucket_name, "--jurisdiction", b.jurisdiction] })),
  ...(found.space ? [] : [{ makes: `KV namespace ${KEYS_SPACE}, in every region: each box's keys, wrapped under KEYS_MASTER`, command: ["kv", "namespace", "create", KEYS_SPACE] }]),
];
const MIGRATE: Step = { makes: `the tables in ${DATABASE.database_name}, from each file it has not had yet`, command: ["d1", "migrations", "apply", DATABASE.database_name, "--remote"] };
const UPLOAD: Step = { makes: `Worker ${SETTINGS.name}, with its four secrets and with no address`, command: ["deploy", "--no-bundle", "--secrets-file", "/dev/stdin"] };
const TAKE_ADDRESS: Step = { makes: `the custom domain ${ADDRESS}: its DNS record and its certificate. Wrangler asks you first when the name is in use`, command: ["triggers", "deploy"] };
const PUBLISH: Step = { makes: `a new version of Worker ${SETTINGS.name}. Wrangler asks you first when somebody changed it in the dashboard`, command: ["deploy", "--no-bundle", "--strict"] };

const shown = (command: readonly string[]): string => `npx ${WRANGLER} ${command.join(" ")}`;

const plan = Effect.fn("hosted/deploy.plan")(function* () {
  const files = yield* Files;
  const { say } = yield* Owner;
  const names = (yield* files.list(MIGRATIONS)).filter((name) => name.endsWith(".sql"));
  const tables = yield* Effect.forEach(names, (name) => files.readText(`${MIGRATIONS}/${name}`).pipe(Effect.map((sql) => `     ${name}: ${[...sql.matchAll(/^(create table(?: if not exists)?|alter table) "?(\w+)"?/gim)].map(([, verb, table]) => (verb!.toLowerCase().startsWith("alter") ? `changes ${table}` : table)).join(", ")}`)));
  const code = yield* buildWorker(LIVE);
  const step = ({ makes, command }: Step, at: number): string => `${String(at).padStart(2)}. ${makes}\n     ${shown(command)}`;
  const made = stores(NOTHING);
  const { vars } = SETTINGS;
  yield* say([
    `The plan for ${ADDRESS}. Nothing was changed, and no account was asked: this is the whole of it for an account that has none of it yet. Whatever is there already is kept.`,
    "",
    "What has to be there first. This does not make it:",
    "  - A Cloudflare account on the Workers Paid plan, with R2 turned on.",
    `  - The zone of ${vars.PASSKEY_DOMAIN} in that account, active.`,
    `  - Email Sending turned on for ${vars.MAIL_FROM.split("@")[1]}, or no code reaches anybody.`,
    `  - You signed in on this machine: npx ${WRANGLER} login`,
    "",
    "What --apply would make, in this order:",
    ...made.map((s, i) => step(s, i + 1)),
    step(MIGRATE, made.length + 1),
    ...tables,
    `${String(made.length + 2).padStart(2)}. One entry in ${KEYS_SPACE}, named ${CHECK} and a digest of KEYS_MASTER, so that a wrong key can be told from the right one`,
    `     ${shown(["kv", "key", "put", `${CHECK}<digest>`, "1", "--namespace-id", "<its id>", "--remote"])}`,
    step(UPLOAD, made.length + 3),
    `     code: one file of ${Math.ceil(code.length / 1024)} KiB, sha256 ${createHash("sha256").update(code).digest("hex")}`,
    `     runs as: compatibility date ${SETTINGS.compatibility_date}, ${SETTINGS.compatibility_flags.join(", ")}, ${SETTINGS.limits.cpu_ms / 1000} seconds of processor time a request, logs on, no workers.dev address and no preview addresses`,
    `     Durable Object class ${SETTINGS.durable_objects.bindings[0].class_name}, with SQLite, bound as ${SETTINGS.durable_objects.bindings[0].name}: one object for each box and one for the platform. A box's object is made when a founder makes the box`,
    `     ${DATABASE.binding} is ${DATABASE.database_name}. ${SETTINGS.r2_buckets.map((b) => `${b.binding} is ${b.bucket_name}`).join(". ")}. ${SETTINGS.kv_namespaces[0].binding} is ${KEYS_SPACE}`,
    `     ${SETTINGS.send_email[0].name} sends mail, from ${SETTINGS.send_email[0].allowed_sender_addresses[0]} only`,
    `     ${SETTINGS.ratelimits[0].name} lets ${SETTINGS.ratelimits[0].simple.limit} requests a minute through for one connection`,
    ...Object.entries(vars).map(([name, value]) => `     ${name} = ${value}`),
    "     ACCOUNTS_SECRET: made here, sent through a pipe, never shown. Losing it signs everybody out",
    "     TOKEN_SIGNING_KEY: made here, sent through a pipe, never shown. Losing it disconnects every assistant",
    "     KEYS_MASTER: made here, sent through a pipe, and shown to you once. Losing it loses every box",
    "     ADDRESS_KEY: made from KEYS_MASTER, sent through a pipe, never shown. Losing both loses every account",
    step(TAKE_ADDRESS, made.length + 4),
    "",
    "What it asks you: to keep KEYS_MASTER and paste it back before the Worker is published, and whatever wrangler asks about the address.",
    "What it never does: delete anything, replace a secret that is set, or write a secret to a file, a command line or a log.",
    "",
    `To do it: node packages/hosted/deploy.ts --apply`,
  ].join("\n"));
});

/** What every wrangler run here has: nothing sent about its use, and no log file. */
const QUIET = { WRANGLER_SEND_METRICS: "false", WRANGLER_WRITE_LOGS: "false", WRANGLER_LOG: "log", WRANGLER_LOG_SANITIZE: "true" };
type How = Pick<ProcessRun, "input" | "stdin" | "stdout" | "stderr">;
/** On the owner's own terminal, so that wrangler asks them. Without one it answers its own questions with yes. */
const THEIRS: How = { stdin: "inherit", stdout: "inherit", stderr: "inherit" };

const wranglerIn = (cwd: string) => {
  const run = Effect.fnUntraced(function* (command: readonly string[], how: How = {}) {
    const args = ["--yes", WRANGLER, ...command];
    // Node gives a child a socket, which cannot be opened by its path. `cat` turns it into a pipe, which can.
    const piped = command.includes("/dev/stdin");
    return yield* runProcess({ feature: `wrangler ${command.slice(0, 3).join(" ")}`, cwd, env: QUIET, ...how, ...(piped ? { command: "sh", args: ["-c", 'cat | "$0" "$@"', "npx", ...args] } : { command: "npx", args }) });
  });
  const failed = (command: readonly string[], text: string) => new CannotRun({ message: `wrangler ${command.join(" ")} did not work, and nothing after it was done. Run this again to go on.\n${text.trim()}` });
  const does = Effect.fnUntraced(function* (command: readonly string[], how?: How) {
    const result = yield* run(command, how);
    if (result.status !== 0) return yield* failed(command, result.stderr || result.stdout);
    return result.stdout;
  });
  const json = Effect.fnUntraced(function* <A>(command: readonly string[], reads: (value: unknown) => A) {
    const text = yield* does(command);
    return yield* Effect.try({ try: () => reads(JSON.parse(text)), catch: () => failed(command, "its answer could not be read") });
  });
  return { run, does, json, failed };
};
type Wrangler = ReturnType<typeof wranglerIn>;

const rowsOf = (value: unknown): readonly Readonly<Record<string, unknown>>[] => { if (!Array.isArray(value)) throw new Error("not a list"); return value; };

const look = Effect.fn("hosted/deploy.look")(function* ({ run, does, json, failed }: Wrangler) {
  const database = yield* json(["d1", "list", "--json"], (v) => rowsOf(v).find((d) => d["name"] === DATABASE.database_name)?.["uuid"]);
  const buckets = yield* Effect.forEach(SETTINGS.r2_buckets, (b) => does(["r2", "bucket", "list", "--jurisdiction", b.jurisdiction]).pipe(Effect.map((text) => (text.split("\n").some((line) => /^name:\s+(\S+)\s*$/.exec(line)?.[1] === b.bucket_name) ? [b.bucket_name] : []))));
  const space = yield* json(["kv", "namespace", "list"], (v) => rowsOf(v).find((s) => s["title"] === KEYS_SPACE)?.["id"]);
  const list = ["secret", "list", "--name", SETTINGS.name, "--format", "json"];
  const listed = yield* run(list);
  const absent = listed.status !== 0 && `${listed.stdout}${listed.stderr}`.includes(`Worker "${SETTINGS.name}" not found`);
  if (listed.status !== 0 && !absent) return yield* failed(list, listed.stderr || listed.stdout);
  const secrets = absent ? undefined : yield* Effect.try({ try: () => rowsOf(JSON.parse(listed.stdout)).map((s) => String(s["name"])), catch: () => failed(list, "its answer could not be read") });
  return { ...(typeof database === "string" ? { database } : {}), buckets: buckets.flat(), ...(typeof space === "string" ? { space } : {}), ...(secrets ? { secrets } : {}) } satisfies Found;
});

/** The one account to publish to. Wrangler would pick for the owner, or fail halfway. */
const accountName = Effect.fnUntraced(function* ({ json }: Wrangler) {
  const accounts = yield* json(["whoami", "--json"], (v) => rowsOf((v as { readonly accounts?: unknown }).accounts));
  const chosen = process.env.CLOUDFLARE_ACCOUNT_ID;
  const account = chosen ? accounts.find((a) => a["id"] === chosen) : accounts.length === 1 ? accounts[0] : undefined;
  if (!account) return yield* new Refused({ rule: "account", message: `you can reach ${accounts.length} Cloudflare accounts and this does not choose between them.`, hint: "Set CLOUDFLARE_ACCOUNT_ID to the one to publish to." });
  return String(account["name"]);
});

/** The key the owner keeps: the one the stores were made under, or a new one they have shown that they kept. */
const masterFor = Effect.fnUntraced(function* ({ json, does }: Wrangler, space: string) {
  const { say, shows, asks } = yield* Owner;
  const checks = yield* json(["kv", "key", "list", "--namespace-id", space, "--prefix", CHECK, "--remote"], (v) => rowsOf(v).map((k) => k["name"]));
  if (checks.length > 0) {
    yield* say(`${KEYS_SPACE} was made under a KEYS_MASTER you kept, and the Worker does not have it. A new key would open none of the boxes.`);
    const typed = Redacted.make((yield* asks("Paste the KEYS_MASTER you kept (it is not shown): ")).trim());
    if (!checks.includes(checkOf(typed))) return yield* new Refused({ rule: "master", message: "that is not the key these boxes were made under. Nothing was published." });
    return typed;
  }
  const { master } = yield* localKeys;
  const kept: Effect.Effect<void, CannotRun> = shows(Redacted.value(master), "This is KEYS_MASTER. It opens every box, and nobody can give it to you again: not Cloudflare, not this program.\nPut it in your password manager now. If you kept one from an earlier try that did not finish, replace it.").pipe(
    Effect.andThen(asks("Paste it back from where you put it (it is not shown): ")),
    Effect.flatMap((typed) => (typed.trim() === Redacted.value(master) ? Effect.void : Effect.andThen(say("That is not the key. Here it is again."), kept))),
  );
  yield* kept;
  yield* does(["kv", "key", "put", checkOf(master), "1", "--namespace-id", space, "--remote"]);
  return master;
});

const apply = Effect.fn("hosted/deploy.apply")(function* () {
  const files = yield* Files;
  const { say, present } = yield* Owner;
  if (!present) return yield* new Refused({ rule: "owner", message: "this publishes from its owner's own terminal, and not from a script, a build or an assistant: a person has to keep KEYS_MASTER, and wrangler answers its own questions with yes when nobody is there. Nothing was made." });
  const folder = yield* Effect.acquireRelease(files.makeTempDirectory("naive-publish-"), (path) => Effect.ignore(files.remove(path)));
  const wrangler = wranglerIn(folder);
  const { does } = wrangler;

  const account = yield* accountName(wrangler);
  const found = yield* look(wrangler);
  const missing = SETTINGS.secrets.required.filter((name) => !found.secrets?.includes(name));
  const needsMaster = missing.includes("KEYS_MASTER") || missing.includes("ADDRESS_KEY");

  const making = stores(found);
  const last = found.secrets ? [PUBLISH] : [UPLOAD, TAKE_ADDRESS];
  yield* say([`Publishing to the Cloudflare account "${account}":`, ...[...making, MIGRATE, ...last].map((s) => `  - ${s.makes}`), ...(found.secrets && missing.length > 0 ? [`  - the secrets it does not have: ${missing.join(", ")}`] : [])].join("\n"));
  for (const step of making) yield* does(step.command);
  const { database, space } = yield* look(wrangler);
  if (!database || !space) return yield* new CannotRun({ message: "Cloudflare does not list what was just made yet. Run this again in a minute." });

  const { main: _main, define: _define, $schema: _schema, ...settings } = { main: "", $schema: "", ...SETTINGS };
  const live = { ...settings, main: "code/worker.js", d1_databases: [{ ...DATABASE, database_id: database }], kv_namespaces: [{ ...SETTINGS.kv_namespaces[0], id: space }] };
  const write = (value: object) => files.writeText(`${folder}/wrangler.json`, JSON.stringify(value, null, 2));
  const { routes: _routes, ...unaddressed } = live;
  yield* files.writeText(`${folder}/code/worker.js`, yield* buildWorker(LIVE));
  for (const name of yield* files.list(MIGRATIONS)) yield* files.writeText(`${folder}/${DATABASE.migrations_dir}/${name}`, yield* files.readText(`${MIGRATIONS}/${name}`));
  yield* write(live);
  yield* does(MIGRATE.command);

  if (missing.length > 0) {
    const made = yield* localKeys;
    const master = needsMaster ? yield* masterFor(wrangler, space) : made.master;
    const values: Readonly<Record<string, Redacted.Redacted<string>>> = { ACCOUNTS_SECRET: made.accounts, TOKEN_SIGNING_KEY: made.signing, KEYS_MASTER: master, ADDRESS_KEY: addressKeyOf(master) };
    const sent = yield* Effect.forEach(missing, (name) => (values[name] ? Effect.succeed([name, Redacted.value(values[name])] as const) : new Refused({ rule: "secret", message: `this does not know how to make the secret ${name}.` })));
    if (found.secrets) for (const [name, value] of sent) yield* does(["secret", "put", name, "--name", SETTINGS.name], { input: value });
    else {
      yield* write(unaddressed);
      yield* does(UPLOAD.command, { input: JSON.stringify(Object.fromEntries(sent)) });
      yield* write(live);
    }
  }
  yield* does(last.at(-1)!.command, THEIRS);
  yield* say(`Published. The first certificate can take some minutes. Then sign up: NAIVE_PLATFORM_URL=${SETTINGS.vars.PLATFORM_ORIGIN} naive sign-up`);
}, Effect.scoped);

export const deploy = Effect.fn("hosted/deploy")(function* (flags: readonly string[]) {
  if (flags.length === 0 || (flags.length === 1 && flags[0] === "plan")) return yield* plan();
  if (flags.length === 1 && flags[0] === "--apply") return yield* apply();
  return yield* new Refused({ rule: "usage", message: `"${flags.join(" ")}" is not something this does. Nothing was changed.`, hint: "Use no words for the plan, or --apply." });
});

/** The person at one terminal: a real one here, an invented one in the test. */
export const ownerAt = (input: Pick<NodeJS.ReadStream, "isTTY"> & NodeJS.ReadableStream, screen: Pick<NodeJS.WriteStream, "isTTY"> & NodeJS.WritableStream): OwnerShape => {
  const writes = (text: string) => Effect.sync(() => void screen.write(text));
  /** One line typed and not shown. The terminal stops showing what is typed before the words are, so a quick paste is not seen. */
  const hiddenLine = (words: string): Effect.Effect<string, CannotRun> => Effect.callback((resume) => {
    const io = createInterface({ input, output: new Writable({ write: (_text, _encoding, done) => done() }), terminal: true, historySize: 0 });
    const ended = () => resume(Effect.fail(new CannotRun({ message: "the terminal closed. Run this again: it goes on where it stopped." })));
    io.once("close", ended);
    // Closed before the answer is handed on, or it would close the terminal under the next question.
    io.once("line", (typed) => { io.off("close", ended); io.close(); resume(Effect.succeed(typed)); });
    screen.write(words);
    return Effect.sync(() => { io.off("close", ended); io.close(); });
  });
  return {
    present: input.isTTY === true && screen.isTTY === true,
    say: (text) => writes(`${text}\n`),
    shows: (secret, words) => Effect.acquireUseRelease(
      writes("\x1b[?1049h\x1b[2J\x1b[H"),
      () => Effect.asVoid(hiddenLine(`${words}\n\n    ${secret}\n\nPress Enter when it is there. It is not shown again after that. `)),
      () => writes("\x1b[2J\x1b[H\x1b[?1049l"),
    ),
    asks: (question) => Effect.tap(hiddenLine(question), () => writes("\n")),
  };
};

if (import.meta.url === `file://${process.argv[1]}`) await runMain(deploy(process.argv.slice(2)).pipe(Effect.provideService(Owner, ownerAt(process.stdin, process.stdout))));
