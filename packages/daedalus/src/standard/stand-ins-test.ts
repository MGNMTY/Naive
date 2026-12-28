// Tests of how a stand-in is found from the code (./stand-ins.ts, EE-556).
//   node packages/daedalus/src/standard/stand-ins-test.ts
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { importsOf, standInsReached } from "./stand-ins.ts";

const reached = (files: Record<string, string>) => standInsReached(["a/x-test.ts"], new Map(Object.entries(files)));

test("the files a file loads or starts are named from the repository's root, and packages are not", () => {
  const code = 'import { a } from "./near.ts"; import type { B } from "../far.ts"; import { Effect } from "effect"; export * from "./more.ts"; const c = await import("./late.ts"); spawn("node", [new URL("./started.ts", import.meta.url).pathname]);';
  assert.deepEqual([...importsOf("a/x.ts", code)].sort(), ["a/late.ts", "a/more.ts", "a/near.ts", "a/started.ts", "far.ts"]);
});

test("a stand-in is found by its file's name, however many files away", () => {
  assert.deepEqual(reached({ "a/x-test.ts": 'import "./b.ts";', "a/b.ts": 'import "./c/mail-for-tests.ts";', "a/c/mail-for-tests.ts": "" }), ["a/c/mail-for-tests.ts"]);
});

test("a stand-in is found by what the code makes, in the test itself or beside it", () => {
  for (const code of ["const standIn = () => 1;", "function fakeMail() {}", "const stubModel = 1;", "const mock_mail = 1;", "Layer.succeed(HttpClient.HttpClient, client)", "Layer.succeed(\n  HttpClient.HttpClient)(client)", "globalThis.fetch = async () => answer;"]) assert.deepEqual(reached({ "a/x-test.ts": code }), ["a/x-test.ts"], code);
});

test("a real server, a comment and a word that only begins the same are not stand-ins", () => {
  for (const code of ["const pg = await startPostgres();", "// const standIn = () => 1;", "const mockingbird = 1;", "const standing = 1;", "const said = 'a fake mail';", "const live = Layer.succeed(Clock, clock);"]) assert.deepEqual(reached({ "a/x-test.ts": code }), [], code);
});

test("two files that load each other are read once", () => {
  assert.deepEqual(reached({ "a/x-test.ts": 'import "./b.ts";', "a/b.ts": 'import "./x-test.ts"; const fakeMail = 1;' }), ["a/b.ts"]);
});
