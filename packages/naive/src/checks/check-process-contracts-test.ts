// Holds every process, activity and task to its contract on the function views (EE-483, build process-contracts).
// Each function view (docs/master/C2-*) gives each level 3 process one table: what starts it, what it makes, what it
// reads, what governs it and who does it. This test reads those tables again and compares them with the elements, so
// a table and its element cannot drift apart, and an activity or a task cannot name a thing its process does not have.
//
// Frozen by build spec process-contracts (docs/master/builds/process-contracts.json).
//
// The six processes written before this build (1.1.1 to 1.1.5 and 5.1.1) are pinned by their own tests and left out.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isHole, type Element } from "../functions/metamodel/element.ts";
import { pcfElements } from "../functions/metamodel/pcf-elements.ts";
import { valueOf } from "../functions/metamodel/prose.ts";
import { isOwed, type RecordRef } from "../records/record-type.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
/** A slot no table fills: the Inputs cell of 1.4.3 is empty on the Strategy view, and an empty cell does not say "none". */
const UNSAID = ["1.4.3 inputs"];
const PINNED = new Set(["1.1.1", "1.1.2", "1.1.3", "1.1.4", "1.1.5", "5.1.1"]);

/** The parts of a table cell, split at each ";" outside brackets. */
const partsOf = (cell: string): string[] => {
  const parts = [""];
  let depth = 0;
  for (const ch of cell) {
    if (ch === "(" || ch === "[") depth++;
    if (ch === ")" || ch === "]") depth--;
    if (ch === ";" && depth === 0) parts.push("");
    else parts[parts.length - 1] += ch;
  }
  return parts.map((p) => p.trim()).filter(Boolean);
};
const slug = (s: string): string => s.toLowerCase().replace(/['’`]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** A table's word for a record type whose name in code differs. */
const NAMED: Readonly<Record<string, string>> = { measure: "metric", "measure-reading": "metric-reading", contracts: "contract", "labor-policy": "policy" };
/** The thing one part of a cell names: its words without the kind before it and the note after it. */
const thing = (part: string): string => {
  const id = slug(part.replace(/`/g, "").replace(/^(decision|request)s?:\s*/i, "").replace(/\s*\(.*$/, ""));
  return NAMED[id] ?? id;
};

type Table = Readonly<Record<string, string>>;
/** Every process's contract table, by process id. */
const tables = (): ReadonlyMap<string, Table> => {
  const found = new Map<string, Record<string, string>>();
  for (const view of readdirSync(`${ROOT}/docs/master`).filter((d) => /^C2-\d/.test(d))) {
    for (const file of readdirSync(`${ROOT}/docs/master/${view}`).filter((f) => /^processes-.*\.md$/.test(f))) {
      let id = "";
      for (const line of readFileSync(`${ROOT}/docs/master/${view}/${file}`, "utf8").split("\n")) {
        const head = /^#{2,4} .*?(\d+\.\d+\.\d+)\b(?!\.)/.exec(line);
        if (head) { id = head[1] ?? ""; continue; }
        const row = /^\| (Trigger|Outputs|Inputs|Controls|Mechanisms?) \| (.*) \|$/.exec(line);
        if (row && id !== "") found.set(id, { ...found.get(id), [row[1] ?? ""]: row[2] ?? "" });
      }
    }
  }
  return found;
};

/** A name without the ending that tells a request from a decision of the same name. */
const idOf = (ref: RecordRef): string => isOwed(ref) && ref.owed === "request" ? ref.id.replace(/-request$/, "") : ref.id;
const outputs = (e: Element): string[] => (valueOf(e.outputs) ?? []).map((o) => idOf(o.record));
const inputs = (e: Element): string[] => (valueOf(e.inputs) ?? []).map((i) => idOf(i.record));
const controls = (e: Element): string[] => (valueOf(e.controls) ?? []).map((c) => c.ref.id);
const sorted = (xs: Iterable<string>): string[] => [...new Set(xs)].sort();

const byId = new Map(pcfElements.map((e) => [e.id, e]));
const processes = pcfElements.filter((e) => e.level === 3 && !PINNED.has(e.id));
const processOf = (id: string): string => id.split(".").slice(0, 3).join(".");
const contracts = tables();

test("the views give one contract table to every process", () => {
  assert.deepEqual(pcfElements.filter((e) => e.level === 3 && !contracts.has(e.id)).map((e) => e.id), []);
});

test("every process states its outputs, inputs, controls, mechanism and trigger", () => {
  const open = processes.flatMap((e) => (["outputs", "inputs", "controls", "mechanism", "trigger"] as const).filter((s) => isHole(e[s])).map((s) => `${e.id} ${s}`));
  assert.deepEqual(open, UNSAID);
});

test("a process makes and reads exactly what its table on the function view says", () => {
  const wrong = processes.flatMap((e) => {
    const t = contracts.get(e.id) ?? {};
    const made = sorted(partsOf(t["Outputs"] ?? "").map(thing)), read = sorted(partsOf(t["Inputs"] ?? "").filter((p) => !/^none/i.test(p)).map(thing));
    return [
      ...(made.join() === sorted(outputs(e)).join() ? [] : [`${e.id} makes ${sorted(outputs(e)).join(", ")}; the table says ${made.join(", ")}`]),
      ...(read.join() === sorted(inputs(e)).join() ? [] : [`${e.id} reads ${sorted(inputs(e)).join(", ")}; the table says ${read.join(", ")}`]),
    ];
  });
  assert.deepEqual(wrong, []);
});

test("an activity or a task names only what its process makes, reads and is governed by", () => {
  const wrong = pcfElements.filter((e) => e.level > 3 && !PINNED.has(processOf(e.id))).flatMap((e) => {
    const p = byId.get(processOf(e.id));
    assert.ok(p, `no process above ${e.id}`);
    const made = new Set(outputs(p)), read = new Set([...inputs(p), ...made]), governs = new Set(controls(p));
    return [
      ...outputs(e).filter((x) => !made.has(x)).map((x) => `${e.id} makes ${x}, which ${p.id} does not`),
      ...inputs(e).filter((x) => !read.has(x)).map((x) => `${e.id} reads ${x}, which ${p.id} neither reads nor makes`),
      ...controls(e).filter((x) => !governs.has(x)).map((x) => `${e.id} is governed by ${x}, which ${p.id} is not`),
    ];
  });
  assert.deepEqual(wrong, []);
});

test("every trigger says in plain words what starts the process", () => {
  const silent = processes.flatMap((e) => (valueOf(e.trigger) ?? []).filter((t) => !isOwed(t.ref) || (t.ref.words ?? "") === "").map((t) => `${e.id} ${t.ref.id}`));
  assert.deepEqual(silent, []);
});
