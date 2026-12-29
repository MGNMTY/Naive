#!/usr/bin/env node
// The command that writes a record shows which fields it needs (EE-712): typed with no file, it names the file it takes, the
// fields the record must have with what each may hold, and the ones it may have, read from the record's own schema.
// Every value in it is a test value.
//
//   node packages/naive/src/interfaces/tests/write-help-test.ts
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { runSync } from "../../core/effect/run.ts";
import { repo, routes } from "../../router/router.ts";

let pass = 0, fail = 0;
const expect = (name: string, ok: boolean, saw: unknown = ""): void => {
  if (ok) { pass += 1; console.log(`pass  ${name}`); } else { fail += 1; console.log(`FAIL  ${name}  ${JSON.stringify(saw).slice(0, 400)}`); }
};
const root = mkdtempSync(join(tmpdir(), "write-help-")), dir = join(root, "v");
const cli = fileURLToPath(new URL("../cli/naive.ts", import.meta.url));
const naive = (args: readonly string[], input?: string) => spawnSync(process.execPath, [cli, ...args], { cwd: dir, encoding: "utf8", ...(input === undefined ? {} : { input }) });
type Shape = { readonly required?: readonly string[]; readonly properties?: Readonly<Record<string, unknown>> };

try {
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "venture.json"), JSON.stringify({ id: "v", name: "TEST business", type: "software-startup", parent: null, owner: "self", status: "active", layers: {}, phase: "discovery", departments: ["supply-chain"] }));

  const asked = naive(["supply-chain/items/test-part", "write"]);
  expect("with no file it writes nothing and says which command does", asked.status === 2 && asked.stderr.includes("naive supply-chain/items/test-part write --input <file.json> --as person") && !existsSync(join(dir, "supply-chain/items/test-part.json")), asked.stderr);
  expect("it takes the id from the command", /^ {2}id: test-part$/m.test(asked.stderr), asked.stderr);
  expect("it names every answer a choice takes", /^ {2}kind: one of part, material, packaging, /m.test(asked.stderr), asked.stderr);
  const bill = naive(["supply-chain/bills-of-materials/test-bill", "write"]);
  expect("it says what each line of a list must have", /^ {2}lines: a list of at least 1, each a group with item \(text\), quantity \(a number\)$/m.test(bill.stderr), bill.stderr);

  const help = await import("../cli/write-help.ts" as string).then((m: typeof import("../cli/write-help.ts")) => m.writeHelp, () => null);
  const written = routes().filter((r) => r.kind === "record" && r.form === "json" && r.schema && r.actions.includes("write"));
  const wrong = written.filter((r) => {
    if (!help) return true;
    const schema = JSON.parse(readFileSync(join(repo, r.schema as string), "utf8")) as Shape, text = String(runSync(help(r.route, "x", join(repo, r.schema as string))));
    const must = schema.required ?? [], may = Object.keys(schema.properties ?? {}).filter((k) => !must.includes(k));
    const named = new Set((/^It may also have: (.*)$/m.exec(text)?.[1] ?? "").split(", ").filter(Boolean));
    return !must.every((k) => text.includes(`\n  ${k}: `)) || named.size !== may.length || !may.every((k) => named.has(k));
  });
  expect("for every record a person can write, it names each field the schema asks for and each it allows, and no other", written.length > 0 && wrong.length === 0, wrong.map((r) => r.route).slice(0, 5));

  const kept = naive(["supply-chain/items/test-part", "write", "--input", "-", "--as", "person"], JSON.stringify({ id: "test-part", name: "TEST part", kind: "part", unit: "TEST" }));
  expect("a write that is given a record still writes it", kept.status === 0 && existsSync(join(dir, "supply-chain/items/test-part.json")), kept.stdout + kept.stderr);
} finally { rmSync(root, { recursive: true, force: true }); }

console.log(`\n${pass} pass, ${fail} fail`);
process.exitCode = fail > 0 ? 1 : 0;
