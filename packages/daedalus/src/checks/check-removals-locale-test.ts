// The removals check asks git for its search in the plain C locale, whatever the machine's own. In a UTF-8 one, which
// GitHub's machines have, the search over many names took minutes, and it finds the same uses. A stand-in git writes down
// the locale it was given and hands every call to the real one.
//
//   node packages/daedalus/src/checks/check-removals-locale-test.ts
import { execFileSync, spawnSync } from "node:child_process";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import assert from "node:assert/strict";
import { REMOVALS } from "./check-removals.ts";

test("in a UTF-8 locale the search runs in the C locale and finds a use beside letters that are not ASCII", () => {
  const root = mkdtempSync(join(tmpdir(), "removals-locale-")), bin = mkdtempSync(join(tmpdir(), "removals-git-"));
  try {
    const put = (file: string, text: string) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
    put("src/old.ts", "export const old = 1;\n");
    put("src/uses.ts", '// Übersicht für „alt“\nimport { old } from "./old.ts"; // é\n');
    put("docs/decisions/EE-1.json", '{ "id": "EE-1", "status": "in-force" }\n');
    put(REMOVALS, JSON.stringify({ says: "", things: [{ id: "old", group: "used", what: "An old thing.", replaced_by: ["EE-1"], paths: ["src/old.ts"], passages: [], names: [], used_by: ["src/uses.ts"], pulls: [], note: "" }] }));
    execFileSync("git", ["init", "-q"], { cwd: root });
    const real = execFileSync("sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    writeFileSync(join(bin, "git"), `#!/bin/sh\necho "$1 $LC_ALL" >> "${bin}/calls"\nexec "${real}" "$@"\n`);
    chmodSync(join(bin, "git"), 0o755);
    const r = spawnSync(process.execPath, [join(import.meta.dirname, "check-removals.ts"), "--root", root], { encoding: "utf8", env: { ...process.env, PATH: `${bin}:${process.env["PATH"]}`, LANG: "C.UTF-8", LC_ALL: "C.UTF-8" } });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    const searches = readFileSync(join(bin, "calls"), "utf8").split("\n").filter((l) => l.startsWith("grep"));
    assert.deepEqual([...new Set(searches)], ["grep C"]);
  } finally {
    rmSync(root, { recursive: true, force: true });
    rmSync(bin, { recursive: true, force: true });
  }
});
