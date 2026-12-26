// Plays small uses for real: a command, a terminal that asks, a page, a Postgres row and a kill halfway, each once as it
// should go and once not.
//   node --test packages/daedalus/src/groundwork/run-use-test.ts
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { runPromise } from "../../../kernel/src/ports/run.ts";
import { play } from "./run-use.ts";
import { asPage, filled, missingFrom, steady, type Played, type Given, type Step } from "./use.ts";

const folder = mkdtempSync(join(tmpdir(), "use-")), node = process.execPath;
const HTML = "<h1>TEST invitation</h1><label>Name <input id=n></label><button onclick=\"document.body.append(' Hello '+n.value)\">Agree</button>";
let server: Server, page = "", last: Given | undefined;

before(async () => {
  server = createServer((_q, a) => { a.writeHead(200, { "content-type": "text/html" }); a.end(HTML); });
  await new Promise<void>((up) => { server.listen(0, "127.0.0.1", up); });
  page = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => { server.close(); rmSync(folder, { recursive: true, force: true }); });

const file = (name: string, text: string): string => { const at = join(folder, name); writeFileSync(at, text); return at; };
const playing = async (...steps: readonly [Step, ...Step[]]): Promise<{ readonly steps: readonly Played[]; readonly pictures: number; readonly page: string }> => {
  const take = await runPromise(play({ id: "t", who: "a test founder", wants: "to test", world: (given) => Effect.sync(() => { last = given; return { ...given, env: { USE_TEST: "yes" }, page }; }), steps }, "t", { commit: "0123456789abcdef", changed: false }));
  return { steps: take.recording.steps, pictures: take.pictures.size, page: asPage(take.recording) };
};
const base = { says: "does it", at: ["records"] };

test("a typed command: its exit and its words are judged, a part is kept for the next step, and its folder is not recorded", async () => {
  const r = await playing(
    { ...base, _tag: "Type", command: [node, "-e", "console.log('Question ab12c. In', process.cwd(), process.env.USE_TEST)"], sees: { exit: 0, words: ["Question"] }, keep: { name: "code", from: "Question (\\w+)\\." } },
    { ...base, _tag: "Type", command: [node, "-e", "console.log(process.argv[1]); process.exit(3)", "{code}"], sees: { exit: 0, words: ["saved"], not: ["ab12c"] } },
  );
  assert.deepEqual(r.steps[0]!.missing, []);
  assert.equal(r.steps[0]!.saw, "Question ab12c. In <folder> yes");
  assert.deepEqual(r.steps[1]!.missing, ["exit 0, and it was 3", "the words \"saved\"", "no \"ab12c\", and it was there"]);
  assert.match(r.page, /1 of 2 steps did not go as they should/);
});
test("an answer is typed at a real terminal when the program asks, and a question that never comes is named", async () => {
  const asks = file("asks.mjs", "import{createInterface}from'node:readline/promises';const r=createInterface({input:process.stdin,output:process.stdout});console.log('terminal',process.stdin.isTTY);const a=await r.question('Who? ');console.log('Hello '+a);r.close();");
  const [good, bad] = (await playing(
    { ...base, _tag: "Type", command: [node, asks], answers: [{ when: "Who?", type: "Test Person" }], sees: { exit: 0, words: ["terminal true", "Hello Test Person"] } },
    { ...base, _tag: "Type", command: [node, "-e", "console.log('nothing to ask')"], answers: [{ when: "Who?", type: "x" }], sees: { exit: 0 } },
  )).steps;
  assert.deepEqual(good!.missing, []);
  assert.deepEqual(bad!.missing, ["the question \"Who?\""]);
});
test("a page is opened, filled and clicked, with a picture, and a button that is not there is named", async () => {
  const r = await playing(
    { ...base, _tag: "Open", path: "/", does: [{ _tag: "Fill", label: "Name", text: "Test Guest" }, { _tag: "Click", button: "Agree" }], sees: { words: ["Hello Test Guest"] } },
    { ...base, _tag: "Open", path: "/", does: [{ _tag: "Click", button: "Send" }], sees: {} },
  );
  assert.deepEqual(r.steps[0]!.missing, []);
  assert.match(r.steps[0]!.did, /^open <page>\/, then fill/);
  assert.deepEqual(r.steps[1]!.missing, ["a button \"Send\""]);
  assert.equal(r.pictures, 2);
});
test("a page that nothing serves yet is what the person finds, and the run goes on", async () => {
  page = "";
  const r = await playing({ ...base, _tag: "Open", path: "/invitation", sees: {} }, { ...base, _tag: "Type", command: [node, "-e", "0"], sees: { exit: 0 } });
  assert.deepEqual(r.steps.map((s) => s.missing), [["a page: nothing serves one"], []]);
});
test("a row is read from Postgres, a missing table shows Postgres's own words, and a kill halfway leaves what was saved", async () => {
  // Saves one row, waits, and would save a second. Killed between the two, exactly one is there.
  const saves = file("saves.mjs", "import{spawnSync}from'node:child_process';const q=s=>spawnSync('psql',['-X','-d',process.argv[2],'-c',s]);q('insert into kept values (1)');await new Promise(r=>setTimeout(r,20000));q('insert into kept values (2)');");
  const quick = file("quick.mjs", "console.log('done')");
  const r = await playing(
    { ...base, _tag: "Row", sql: "select * from kept", sees: { exit: 0 } },
    { ...base, _tag: "Row", sql: "create table kept (n int)", sees: { exit: 0 } },
    { ...base, _tag: "Kill", command: [node, saves, "{database}"], halfway: { row: "select 1 from kept" }, sees: {} },
    { ...base, _tag: "Row", sql: "select count(*) as saved from kept", sees: { exit: 0, words: ["saved 1"] } },
    { ...base, _tag: "Kill", command: [node, quick], halfway: { prints: "never printed" }, sees: {} },
  );
  assert.match(r.steps[0]!.saw, /relation "kept" does not exist/);
  assert.deepEqual(r.steps[0]!.missing.length, 1);
  assert.deepEqual([r.steps[2]!.missing, r.steps[2]!.exit, r.steps[3]!.missing], [[], null, []]);
  assert.match(r.steps[4]!.missing[0]!, /before it could be killed/);
  assert.ok(last && !existsSync(last.folder), "its folder is gone, and its Postgres with it");
  assert.doesNotMatch(r.page, /postgres:\/\//, "the database's address is not recorded");
});
test("pure: words match across line breaks, an unknown name stays, and colours go", () => {
  assert.deepEqual(missingFrom({ words: ["two words"] }, 0, "two\n  words"), []);
  assert.equal(filled("yes {code} {none}", new Map([["code", "ab"]])), "yes ab {none}");
  assert.equal(steady("\u001b[31mred\u001b[0m\r\nin /w/x", { folder: "/w/x", env: {} }), "red\nin <folder>");
});
