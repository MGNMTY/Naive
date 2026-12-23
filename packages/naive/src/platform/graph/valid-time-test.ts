// A read as of a valid time folds only moves the table has, and shows a correction from its stated time (models/valid-time).
import assert from "node:assert/strict";
import test from "node:test";
import { holdsFrom, linesAsOf } from "./valid-time.ts";

const line = (event: string, valid: string) => ({ event, valid, moves: event !== "amend" });
const table: Readonly<Record<string, string>> = { "none open": "open", "open close": "closed", "closed reopen": "open" };
const fold = (lines: readonly { readonly event: string; readonly moves: boolean }[]) =>
  lines.filter((l) => l.moves).reduce((s, l) => table[`${s} ${l.event}`] ?? "illegal", "none");

test("a move stated earlier than the move before it never leaves a gap (models/valid-time, stated)", () => {
  const lines = [line("open", "2026-03-01"), line("close", "2026-02-01")];
  assert.equal(fold(lines.filter((l) => l.valid <= "2026-02-15")), "illegal");
  assert.equal(fold(linesAsOf(lines, "2026-02-15")), "none");
  assert.equal(fold(linesAsOf(lines, "2026-03-01")), "closed");
});

test("a correction holds from its stated time, before later moves (models/valid-time, clampall)", () => {
  const lines = [line("open", "2026-01-01"), line("close", "2026-03-01"), line("amend", "2026-01-15")];
  assert.deepEqual(holdsFrom(lines), ["2026-01-01", "2026-03-01", "2026-01-15"]);
  assert.deepEqual(linesAsOf(lines, "2026-02-01").map((l) => l.event), ["open", "amend"]);
});

test("every legal history of up to five lines reads legally as of every time", () => {
  const times = ["1", "2", "3"];
  const next = (s: string) => Object.keys(table).filter((k) => k.startsWith(`${s} `)).map((k) => k.split(" ")[1]!).concat(s === "none" ? [] : ["amend"]);
  let read = 0;
  const walk = (lines: readonly ReturnType<typeof line>[]): void => {
    for (const t of times) { assert.notEqual(fold(linesAsOf(lines, t)), "illegal"); read++; }
    if (lines.length === 5) return;
    for (const e of next(fold(lines))) for (const t of times) walk([...lines, line(e, t)]);
  };
  walk([]);
  assert.ok(read > 1000);
});
