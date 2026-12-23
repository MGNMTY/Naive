// The publishing script against an invented Cloudflare account: what a dry run prints, what an apply makes, what a second
// apply leaves alone, where each secret goes, and a run cut short at every step. No process is started and nothing leaves
// this machine.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PassThrough, Writable } from "node:stream";
import { test } from "node:test";
import { Cause, Effect, Exit, Layer } from "effect";
import { CannotRun } from "../../kernel/src/ports/errors.ts";
import { Files, nodeFs } from "../../kernel/src/ports/fs.ts";
import { fakeProcess, Process, type ProcessResult, type ProcessRun } from "../../kernel/src/ports/process.ts";
import { deploy, Owner, ownerAt } from "../deploy.ts";

type Settings = { readonly main: string; readonly routes?: readonly unknown[]; readonly d1_databases: readonly { readonly database_id: string }[]; readonly kv_namespaces: readonly { readonly id: string }[]; readonly vars: Readonly<Record<string, string>> };
type Account = {
  readonly databases: { name: string; uuid: string; region: string }[];
  readonly buckets: { name: string; region: string }[];
  readonly spaces: { title: string; id: string; keys: string[] }[];
  worker?: { settings: Settings; code: string; readonly secrets: Record<string, string>; address: boolean };
  migrated: boolean;
};
const said = (stdout: string): ProcessResult => ({ status: 0, stdout, stderr: "" });
const refused = (stderr: string): ProcessResult => ({ status: 1, stdout: "", stderr });

/** An account that answers what wrangler 4.177.0 answers, as far as the script asks. */
const cloudflare = (account: Account) => (spec: ProcessRun): ProcessResult => {
  const args = (spec.args ?? []).slice((spec.args ?? []).findIndex((a) => a.startsWith("wrangler@")) + 1);
  const option = (name: string): string | undefined => { const at = args.indexOf(name); return at < 0 ? undefined : args[at + 1]; };
  const settings = (): Settings => JSON.parse(readFileSync(join(spec.cwd!, "wrangler.json"), "utf8"));
  const asked = args.slice(0, 3).join(" ");
  if (asked.startsWith("whoami")) return said(JSON.stringify({ loggedIn: true, accounts: [{ id: "a1", name: "Invented" }] }));
  if (asked.startsWith("d1 list")) return said(JSON.stringify(account.databases));
  if (asked.startsWith("d1 create")) { account.databases.push({ name: args[2]!, uuid: "d1-id", region: option("--jurisdiction")! }); return said("made"); }
  if (asked === "d1 migrations apply") { account.migrated = true; return said("applied"); }
  if (asked === "r2 bucket list") return said(`Listing buckets...\n${account.buckets.filter((b) => b.region === option("--jurisdiction")).map((b) => `name:           ${b.name}\ncreation_date:  2026-12-23T00:00:00.000Z`).join("\n\n")}`);
  if (asked === "r2 bucket create") { account.buckets.push({ name: args[3]!, region: option("--jurisdiction")! }); return said("made"); }
  if (asked === "kv namespace list") return said(JSON.stringify(account.spaces.map(({ title, id }) => ({ title, id }))));
  if (asked === "kv namespace create") { account.spaces.push({ title: args[3]!, id: "kv-id", keys: [] }); return said("made"); }
  if (asked === "kv key list") return said(JSON.stringify(account.spaces.find((s) => s.id === option("--namespace-id"))!.keys.filter((k) => k.startsWith(option("--prefix")!)).map((name) => ({ name }))));
  if (asked === "kv key put") { account.spaces.find((s) => s.id === option("--namespace-id"))!.keys.push(args[3]!); return said("put"); }
  if (asked.startsWith("secret list")) return account.worker ? said(JSON.stringify(Object.keys(account.worker.secrets).map((name) => ({ name, type: "secret_text" })))) : refused('Worker "naive-platform" not found.');
  if (asked.startsWith("secret put")) { account.worker!.secrets[args[2]!] = spec.input!; return said("put"); }
  if (asked.startsWith("deploy")) {
    const secrets = option("--secrets-file") === "/dev/stdin" ? JSON.parse(spec.input!) as Record<string, string> : {};
    const next = settings();
    account.worker = { settings: next, code: readFileSync(join(spec.cwd!, next.main), "utf8"), secrets: { ...account.worker?.secrets, ...secrets }, address: account.worker?.address === true || next.routes !== undefined };
    return said("live");
  }
  if (asked === "triggers deploy") { account.worker!.address = settings().routes !== undefined; return said("live"); }
  return refused(`the invented account does not know ${args.join(" ")}`);
};
const empty = (): Account => ({ databases: [], buckets: [], spaces: [], migrated: false });

/** How a run is cut: the line goes before Cloudflare hears the step, or after it did it and before it answered. */
type Cut = { readonly after: number; readonly done: boolean };

/** The person at the terminal: keeps the key they are shown, and pastes it back when asked. */
const newOwner = (present = true, pastes: string[] = []) => {
  const lines: string[] = [];
  const kept: string[] = [];
  return {
    lines, kept,
    layer: Layer.succeed(Owner, {
      present,
      say: (line) => Effect.sync(() => void lines.push(line)),
      shows: (secret) => Effect.sync(() => void kept.push(secret)),
      asks: () => Effect.sync(() => pastes.shift() ?? kept.at(-1) ?? ""),
    }),
  };
};
type Person = ReturnType<typeof newOwner>;

const run = (account: Account, owner: Person, flags: readonly string[], cut: Cut = { after: Number.POSITIVE_INFINITY, done: false }, answer = cloudflare(account)) => {
  const process = fakeProcess((spec) => {
    if (process.calls.length <= cut.after) return answer(spec);
    if (cut.done && process.calls.length === cut.after + 1) answer(spec);
    return refused("the line was cut");
  });
  const files: string[] = [];
  const watched = { ...nodeFs, writeText: (path: string, text: string | Buffer) => { files.push(String(text)); return nodeFs.writeText(path, text); } };
  return Effect.runPromiseExit(deploy(flags).pipe(Effect.provide(Layer.mergeAll(Layer.succeed(Process, process), Layer.succeed(Files, watched), owner.layer))))
    .then((exit) => ({ exit, calls: process.calls, files }));
};
const why = (exit: Exit.Exit<unknown, unknown>): string => (Exit.isFailure(exit) ? Cause.pretty(exit.cause) : "");
const changes = (calls: readonly ProcessRun[]) => calls.filter((c) => /\b(create|apply|put|deploy)\b/.test((c.args ?? []).join(" ")));

const NAMES = ["naive-platform", "naive-accounts", "naive-lines-eu", "naive-lines-us", "naive-box-keys", "Box", "EMAIL", "https://naive.everything-ecosystem.dev", "everything-ecosystem.dev", "signin@naive.everything-ecosystem.dev", "ACCOUNTS_SECRET", "ADDRESS_KEY", "TOKEN_SIGNING_KEY", "KEYS_MASTER", "0001_better_auth.sql", "0002_platform.sql", "0003_devices.sql"];

test("a plan starts no process, asks nothing, and names every single thing", async () => {
  for (const flags of [[], ["plan"]]) {
    const owner = newOwner();
    const { exit, calls } = await run(empty(), owner, flags);
    assert.ok(Exit.isSuccess(exit), why(exit));
    assert.equal(calls.length, 0);
    assert.deepEqual(owner.kept, []);
    for (const name of NAMES) assert.ok(owner.lines.join("\n").includes(name), `the plan does not name ${name}`);
  }
});

test("a word it does not know changes nothing", async () => {
  for (const flags of [["apply"], ["--aply"], ["plan", "--apply"], ["--apply", "now"]]) {
    const { exit, calls } = await run(empty(), newOwner(), flags);
    assert.ok(Exit.isFailure(exit));
    assert.equal(calls.length, 0);
  }
});

test("an apply to an empty account makes what the plan named, and every secret goes through a pipe only", async () => {
  const account = empty();
  const owner = newOwner();
  const { exit, calls, files } = await run(account, owner, ["--apply"]);
  assert.ok(Exit.isSuccess(exit), why(exit));
  assert.deepEqual(account.databases.map((d) => [d.name, d.region]), [["naive-accounts", "eu"]]);
  assert.deepEqual(account.buckets, [{ name: "naive-lines-eu", region: "eu" }, { name: "naive-lines-us", region: "us" }]);
  assert.deepEqual(account.spaces.map((s) => s.title), ["naive-box-keys"]);
  assert.ok(account.migrated);
  const worker = account.worker!;
  assert.equal(worker.settings.d1_databases[0]!.database_id, "d1-id");
  assert.equal(worker.settings.kv_namespaces[0]!.id, "kv-id");
  assert.ok(worker.address);
  assert.ok(worker.code.length > 100_000);
  assert.deepEqual(Object.keys(worker.secrets).sort(), ["ACCOUNTS_SECRET", "ADDRESS_KEY", "KEYS_MASTER", "TOKEN_SIGNING_KEY"]);
  assert.equal(Buffer.from(worker.secrets["KEYS_MASTER"]!, "base64").length, 32);
  assert.equal(JSON.parse(worker.secrets["TOKEN_SIGNING_KEY"]!).crv, "Ed25519");
  assert.deepEqual(owner.kept, [worker.secrets["KEYS_MASTER"]]);
  const open = [...calls.map((c) => JSON.stringify([c.command, c.args, c.env])), ...files, ...owner.lines, ...account.spaces.flatMap((s) => s.keys), JSON.stringify(worker.settings)].join("\n");
  const secret = JSON.parse(worker.secrets["TOKEN_SIGNING_KEY"]!).d as string;
  for (const value of [...Object.values(worker.secrets), secret]) assert.ok(!open.includes(value), "a secret was written in the open");
  for (const call of calls) assert.equal(call.env?.["WRANGLER_WRITE_LOGS"], "false");
  assert.ok(!calls.some((c) => (c.args ?? []).join(" ").includes("delete")));
});

test("taking the address is asked on the owner's own terminal, never answered for them", async () => {
  const account = empty();
  const { calls } = await run(account, newOwner(), ["--apply"]);
  const uploads = calls.filter((c) => c.args?.includes("--secrets-file"));
  assert.equal(uploads.length, 1);
  const last = calls.at(-1)!;
  assert.ok(last.args?.includes("triggers"));
  assert.deepEqual([last.stdin, last.stdout, last.input], ["inherit", "inherit", undefined]);
});

test("a second apply makes nothing, sets no secret and shows no key", async () => {
  const account = empty();
  await run(account, newOwner(), ["--apply"]);
  const held = () => ({ ...account, worker: { ...account.worker!, settings: undefined, code: undefined } });
  const before = structuredClone(held());
  const owner = newOwner();
  const { exit, calls } = await run(account, owner, ["--apply"]);
  assert.ok(Exit.isSuccess(exit), why(exit));
  assert.deepEqual(held(), before);
  assert.deepEqual(owner.kept, []);
  assert.deepEqual(changes(calls).map((c) => c.args!.filter((a) => /^(d1|migrations|deploy|create|put)$/.test(a)).join(" ")), ["d1 migrations", "deploy"]);
  assert.equal(calls.at(-1)!.stdin, "inherit");
});

test("with no person at a terminal it stops before it makes anything", async () => {
  const account = empty();
  const { exit, calls } = await run(account, newOwner(false), ["--apply"]);
  assert.match(why(exit), /terminal/);
  assert.equal(calls.length, 0);
  assert.deepEqual(account, empty());
});

test("a question the account did not answer is not taken for a no", async () => {
  const account = empty();
  const answer = cloudflare(account);
  const { exit, calls } = await run(account, newOwner(), ["--apply"], undefined, (spec) => (spec.args?.includes("secret") ? refused("fetch failed") : answer(spec)));
  assert.ok(Exit.isFailure(exit));
  assert.deepEqual(changes(calls), []);
});

test("two accounts and none chosen is refused", async () => {
  const account = empty();
  const answer = cloudflare(account);
  const { exit, calls } = await run(account, newOwner(), ["--apply"], undefined, (spec) => (spec.args?.includes("whoami") ? said(JSON.stringify({ loggedIn: true, accounts: [{ id: "a1", name: "One" }, { id: "a2", name: "Two" }] })) : answer(spec)));
  assert.match(why(exit), /2 Cloudflare accounts/);
  assert.deepEqual(changes(calls), []);
});

test("a key pasted back wrong is not used until it is right", async () => {
  const account = empty();
  const owner = newOwner(true, ["not the key"]);
  const { exit } = await run(account, owner, ["--apply"]);
  assert.ok(Exit.isSuccess(exit), why(exit));
  assert.equal(owner.kept.length, 2);
  assert.equal(owner.kept[0], owner.kept[1]);
  assert.equal(account.worker!.secrets["KEYS_MASTER"], owner.kept[0]);
});

test("cut short at every step, the next run finishes it, and the owner holds the key in use", async () => {
  const whole = await run(empty(), newOwner(), ["--apply"]);
  for (const done of [false, true]) for (let after = 0; after < whole.calls.length; after++) {
    const where = `cut after ${after}, ${done ? "done and not answered" : "not done"}`;
    const account = empty();
    const owner = newOwner();
    assert.ok(Exit.isFailure((await run(account, owner, ["--apply"], { after, done })).exit), where);
    const { exit } = await run(account, owner, ["--apply"]);
    assert.ok(Exit.isSuccess(exit), `${where}: ${why(exit)}`);
    assert.equal(account.databases.length + account.buckets.length + account.spaces.length, 4, where);
    assert.equal(account.worker!.secrets["KEYS_MASTER"], owner.kept.at(-1), where);
    assert.equal(account.spaces[0]!.keys.length, 1, where);
    assert.ok(account.worker!.address, where);
  }
});

test("the Worker is gone and its stores are not: only the kept key puts it back, and addresses still find their accounts", async () => {
  const account = empty();
  const first = newOwner();
  await run(account, first, ["--apply"]);
  const { KEYS_MASTER, ADDRESS_KEY } = account.worker!.secrets;
  delete account.worker;
  const wrong = newOwner(true, [createHash("sha256").update("another").digest("base64")]);
  assert.match(why((await run(account, wrong, ["--apply"])).exit), /not the key/);
  assert.equal(account.worker, undefined);
  const again = newOwner(true, [KEYS_MASTER!]);
  const { exit } = await run(account, again, ["--apply"]);
  assert.ok(Exit.isSuccess(exit), why(exit));
  assert.deepEqual(again.kept, []);
  assert.deepEqual([account.worker!.secrets["KEYS_MASTER"], account.worker!.secrets["ADDRESS_KEY"]], [KEYS_MASTER, ADDRESS_KEY]);
});

test("one secret missing from a live Worker is set alone", async () => {
  const account = empty();
  await run(account, newOwner(), ["--apply"]);
  const before = { ...account.worker!.secrets };
  delete account.worker!.secrets["ACCOUNTS_SECRET"];
  const { exit, calls } = await run(account, newOwner(), ["--apply"]);
  assert.ok(Exit.isSuccess(exit), why(exit));
  assert.equal(calls.filter((c) => c.args?.includes("put")).length, 1);
  const { ACCOUNTS_SECRET, ...rest } = account.worker!.secrets;
  assert.notEqual(ACCOUNTS_SECRET, undefined);
  assert.notEqual(ACCOUNTS_SECRET, before["ACCOUNTS_SECRET"]);
  delete before["ACCOUNTS_SECRET"];
  assert.deepEqual(rest, before);
});

test("the owner's terminal going away ends the run and publishes nothing", async () => {
  const account = empty();
  const owner = newOwner();
  const gone = { ...owner, layer: Layer.succeed(Owner, { present: true, say: () => Effect.void, shows: () => Effect.void, asks: () => Effect.fail(new CannotRun({ message: "the terminal closed" })) }) };
  assert.ok(Exit.isFailure((await run(account, gone, ["--apply"])).exit));
  assert.equal(account.worker, undefined);
  assert.deepEqual(account.spaces[0]!.keys, []);
});

test("the terminal: the key is on the second screen only, a paste is never shown, and one question follows another", async () => {
  const seen: string[] = [];
  let raw = false;
  const input = Object.assign(new PassThrough(), { isTTY: true as const, setRawMode: (on: boolean) => void (raw = on) });
  // Answers as fast as a paste can: the moment the words are there. What is typed while the terminal is not raw is shown.
  const answers = new Map([["Press Enter", ""], ["Paste it", "THE-KEY"], ["Again", "SECOND"]]);
  const screen = Object.assign(new Writable({ write: (chunk, _encoding, done) => {
    seen.push(String(chunk));
    for (const [words, answer] of answers) if (String(chunk).includes(words)) { if (!raw) seen.push(answer); setImmediate(() => input.write(`${answer}\r`)); }
    done();
  } }), { isTTY: true as const });
  const owner = ownerAt(input, screen as unknown as NodeJS.WriteStream);
  assert.ok(owner.present);
  assert.deepEqual(await Effect.runPromise(Effect.gen(function* () {
    yield* owner.shows("THE-KEY", "Keep this.");
    return [yield* owner.asks("Paste it: "), yield* owner.asks("Again: ")];
  })), ["THE-KEY", "SECOND"]);
  const all = seen.join("");
  assert.equal(all.split("THE-KEY").length, 2);
  assert.ok(all.indexOf("\x1b[?1049h") < all.indexOf("THE-KEY") && all.indexOf("THE-KEY") < all.indexOf("\x1b[2J\x1b[H\x1b[?1049l"));
  assert.ok(!all.includes("SECOND"));
  const gone = Effect.runPromiseExit(owner.asks("Nobody: "));
  input.end();
  assert.ok(Exit.isFailure(await gone));
});
