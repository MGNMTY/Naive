// What the accounts database holds after people have really used it: every table, every column, every value. It fails on
// a table or column that packages/hosted/src/accounts/tables.ts does not list, on a value that is not of its column's
// kind, and on any word a person typed (D13, EE-363).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { Redacted } from "effect";
import { runPromise } from "../../kernel/src/ports/run.ts";
import { fromSettings, MIGRATIONS } from "../local/migrations.ts";
import { differences, type Kind, TABLES } from "../src/accounts/tables.ts";
import { newAssistant } from "./assistant.ts";
import { ADA, addsSecond, boxesOf, calls, type Device, keptOn, naive, newComputer, newDevice, oneWorld, personTest, provesMailbox, readMail, reads, saysGone, sessionOf, shownCode, shownPage, signsUp, usesPasskey, world } from "./person.ts";

type Row = Record<string, string | number | null>;
type Query = { bind: () => { all: () => Promise<{ results: Row[] }> } };

oneWorld();

const all = async (sql: string): Promise<Row[]> => (await (world().platform.database().prepare(sql) as unknown as Query).bind().all()).results;
const tables = async (): Promise<string[]> => (await all(`select name from sqlite_master where type = 'table' and name not like 'sqlite_%' and name not like '_cf_%'`)).map((r) => String(r["name"]));
const columns = async (): Promise<{ table: string; column: string }[]> =>
  (await Promise.all((await tables()).map(async (table) => (await all(`select name from pragma_table_info('${table}')`)).map((c) => ({ table, column: String(c["name"]) }))))).flat();

test("the migration is what the settings make today", async () => {
  assert.equal(readFileSync(`${MIGRATIONS}/0001_better_auth.sql`, "utf8"), await runPromise(fromSettings()));
});

personTest("the database has the tables and columns that are listed, and no other", async () => {
  const found = await columns();
  assert.deepEqual(differences(found), []);
  // The check itself fails on a new table and on a new column.
  assert.equal(differences([...found, { table: "organization", column: "name" }]).length, 1);
  assert.equal(differences([...found, { table: "user", column: "phone" }]).length, 1);
  assert.equal(differences(found.slice(1)).length, 1);
});

/** What a value of each kind looks like. */
const IS: Readonly<Record<Kind, (v: string | number) => boolean>> = {
  id: (v) => /^[\w-]{16,}$/.test(String(v)),
  hash: (v) => /^([0-9a-f]{64}(@account\.invalid)?(\/(hour|day))?|[\w-]{43}|new|new-again|everyone|sweep|[\w-]{43}\/(hour|day))$/.test(String(v)),
  stored: (v) => /^[A-Za-z0-9]{8,64}$/.test(String(v)),
  "public-key": (v) => /^[A-Za-z0-9+/=]+$/.test(String(v)),
  time: (v) => typeof v === "number" || !Number.isNaN(Date.parse(String(v))),
  number: (v) => typeof v === "number",
  "yes-no": (v) => v === 0 || v === 1,
  word: (v) => String(v).split(/[^\w:./-]+/).filter(Boolean).every((w) => ["first", "further", "waiting", "signs-in", "adds", "removes", "internal", "hybrid", "singleDevice", "multiDevice", "pending", "approved", "denied", "naive-command-line", "public", "me:read", "offline_access", "none", "authorization_code", "refresh_token", "code", "native", "web", world().platform.origin + "/mcp"].includes(w)),
  assistant: () => true,
  // It says which page the passkey was used on, and the hash of what it approved. Chromium adds a line of its own.
  answer: (v) => { const { client_data, ...rest } = JSON.parse(String(v)) as Record<string, string>; return Object.keys(rest).sort().join() === "authenticator_data,signature" && Object.keys(JSON.parse(Buffer.from(client_data!, "base64url").toString()) as object).every((k) => ["type", "challenge", "origin", "crossOrigin", "other_keys_can_be_added_here"].includes(k)); },
  statement: (v) => { const { v: one, approves, does, passkey, from, ...rest } = JSON.parse(String(v)) as Record<string, string>; return String(one) === "1" && approves === "passkey" && /^(adds|removes)$/.test(does!) && /^[A-Za-z0-9+/=]+$/.test(passkey!) && !Number.isNaN(Date.parse(from!)) && Object.keys(rest).length === 0; },
  challenge: () => true,
  empty: () => false,
};

personTest("after sign-ups, sign-ins, an assistant and a sign-out, no column holds what the design forbids", async () => {
  const { computer, device } = await signsUp(world(), ADA);
  const session = sessionOf(computer)!;
  const assistant = await newAssistant(world(), "Desk Assistant", { contacts: ["writer@example.com"], client_uri: "https://assistant.example", software_id: "desk" });
  const lets = async (d: Device, page: string) => {
    await d.page.goto(page);
    await d.page.getByRole("button", { name: "Use my passkey" }).click();
    await reads(d.page, "Let this assistant in?");
    await d.page.locator("#allow-until").filter({ hasText: /./ }).waitFor();
    await d.page.getByRole("button", { name: "Let it in" }).click();
  };
  await lets(device, (await assistant.connects())!);
  await assistant.isLetIn();
  // Left halfway on purpose: a code not used, and a link not opened.
  const half = newComputer();
  const waiting = naive(world(), half, "sign-up");
  await provesMailbox(world(), waiting, "bea@example.com");
  // Touched, and never collected: the passkey's answer waits in the database.
  const touched = newComputer(), left = naive(world(), touched, "sign-in");
  await provesMailbox(world(), left, ADA.address);
  await left.closes();
  await usesPasskey(left, device);
  await reads(device.page, "Done");
  // Added and removed again, so what an account keeps of a change is there.
  const adding = naive(world(), computer, "passkey", "add"), mark = await addsSecond(adding, await newDevice(world()), device); await adding.ends();
  const removing = naive(world(), computer, "passkey", "remove", mark); await saysGone(removing, device); await removing.ends();
  await calls(world(), "/v1/sign-up/code", { body: { address: "cy@example.com" } });
  const unused = await readMail(world(), "cy@example.com");
  const { computer: gone } = await signsUp(world(), { ...ADA, address: "dee@example.com", name: "Dee Example", organization: "Lamp Works", country: "FR", zone: "Europe/Paris" });
  const out = naive(world(), gone, "sign-out"); await out.ends();

  const link = shownPage(waiting).split("#")[1]!, code = shownCode(waiting);
  const typed = [ADA.address, "bea@example.com", "cy@example.com", "dee@example.com", "writer@example.com", ADA.name, "Dee Example", ADA.organization, "Lamp Works", ADA.zone, "Europe/Paris"];
  const secrets = { "the session": session, "the link": link, "the code to type on the page": code.replace("-", ""), "the assistant's access token": assistant.tokens()!.access_token, "the assistant's refresh token": assistant.tokens()!.refresh_token! };
  const network = ["127.0.0.1", "::1", "Mozilla", "node"];

  const found: string[] = [];
  const filled = new Set<string>();
  for (const table of await tables()) {
    for (const row of await all(`select * from "${table}"`)) {
      for (const [column, value] of Object.entries(row)) {
        const kind = TABLES[table]![column]!;
        const at = `${table}.${column}`;
        if (value === null || value === "" || value === "[]" || value === "null") continue;
        filled.add(at);
        if (!IS[kind](value)) found.push(`${at} holds ${JSON.stringify(value)}, which is not ${kind}`);
        const text = String(value).toLowerCase();
        for (const word of [...typed, ...network]) if (text.includes(word.toLowerCase())) found.push(`${at} holds "${word}"`);
        for (const [name, secret] of Object.entries(secrets)) if (String(value).includes(secret)) found.push(`${at} holds ${name} as it was handed out`);
        if (["word", "assistant", "challenge", "stored"].includes(kind) && String(value).includes(unused.code)) found.push(`${at} holds a mailed code`);
        if (/"d":|PRIVATE KEY/.test(String(value))) found.push(`${at} holds a key that can sign`);
      }
    }
  }
  assert.deepEqual(found, []);
  // The run filled what it should have, so the lines above looked at something.
  for (const at of ["user.email", "session.token", "passkey.publicKey", "deviceCode.userCode", "verification.value", "oauthClient.name", "oauthRefreshToken.token", "codeCount.who", "deviceCode.passkey", "deviceCode.assertion", "letIn.statement", "letIn.assertion", "letInBy.passkey", "passkeyChange.by", "passkeyChange.statement", "passkeyChange.assertion"]) assert.ok(filled.has(at), `${at} was filled`);
  for (const table of ["account", "jwks", "oauthAccessToken", "oauthClientAssertion", "oauthConsent"]) assert.equal((await all(`select * from "${table}"`)).length, 0, `${table} holds nothing`);
  // The assistant's own words, whole: its name, and where it is sent back to. Its mail address was dropped.
  const [client] = await all(`select * from "oauthClient"`);
  assert.equal(client!["name"], "Desk Assistant");
  assert.deepEqual(JSON.parse(String(client!["redirectUris"])), [assistant.callback]);

  // A copy of the whole database opens nothing: no stored value is taken as it is stored.
  const guesses = (stored: unknown): string[] => [String(stored), `${stored}.`, `${stored}.${"A".repeat(43)}`, `${stored}.${stored}`];
  for (const row of await all(`select "token" from "session"`)) for (const guess of guesses(row["token"])) assert.equal((await calls(world(), "/v1/me", { session: guess })).status, 401);
  for (const row of await all(`select "deviceCode", "userCode" from "deviceCode"`)) {
    for (const guess of guesses(row["deviceCode"])) assert.equal((await calls(world(), "/v1/sign-up/collect", { body: { device: guess } })).status, 422);
    for (const guess of guesses(row["userCode"])) assert.equal((await calls(world(), "/passkey/request", { body: { link: guess, typed: code }, headers: { origin: world().platform.origin } })).status, 422);
  }
  await waiting.closes();
  await assistant.quits();
});

personTest("what the command line and the Worker print holds no address and no secret, but for the terminal of the person", async () => {
  const computer = newComputer();
  const { terminal } = await signsUp(world(), { ...ADA, address: "eli@example.com", name: "Eli Example", organization: "Quiet Works" }, computer);
  assert.ok(terminal.screen().includes("eli@example.com"), "the person sees what they typed");
  const kept = readFileSync(`${computer.home}/config/platform-session.json`, "utf8");
  for (const word of ["eli@example.com", "Eli Example", "Quiet Works"]) assert.equal(kept.includes(word), false, "the session file says nothing about the person");
  const log = world().platform.log.join("\n");
  assert.match(log, /POST \/v1\/sign-up\/code 200/, "the log was read");
  for (const word of ["@example.com", "Example", "Works", sessionOf(computer)!, "#"]) assert.equal(log.includes(word), false, `the Worker's log holds ${word}`);
});

personTest("nothing a person said can be read in anything the platform stores: the database, the objects' own, R2, the key store", async () => {
  const { computer } = await signsUp(world(), { address: "fern@example.com", name: "Fern Oakley Example", country: "PT", zone: "Europe/Lisbon", organization: "Quillmark Orchard", region: "eu" });
  const { person, space, organizations: [org] } = await boxesOf(world(), computer), kept = keptOn(computer);
  const files = readdirSync(world().platform.kept, { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => ({ at: join(f.parentPath, f.name), bytes: readFileSync(join(f.parentPath, f.name)) }));
  const holding = (word: string): readonly string[] => files.filter(({ bytes }) => bytes.includes(word) || bytes.includes(Buffer.from(word, "utf16le")) || bytes.includes(Buffer.from(word).toString("base64").slice(0, -4))).map((f) => f.at.slice(world().platform.kept.length));
  for (const word of ["fern@example.com", "Fern Oakley", "Quillmark", "Europe/Lisbon", "a Linux computer", kept.session, kept.private_key.split("\n")[1]!, Redacted.value(world().platform.secrets.master), Redacted.value(world().platform.secrets.accounts)]) assert.deepEqual(holding(word), [], word);
  // It looked where things are: the ids are in the open, in the objects' databases and in R2 alike.
  for (const id of [person, space, org!]) assert.ok(holding(id).length >= 2, `${id} is in ${holding(id).join()}`);
  assert.ok(["d1", "r2", "kv", "do"].every((store) => files.some(({ at }) => at.includes(store))), files.map((f) => f.at).slice(0, 8).join());
});
