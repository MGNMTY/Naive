#!/usr/bin/env node
// `naive approve`: what waits for you, in plain words, and the page where you answer it.
//
//   naive approve                list what waits; in a terminal, pick one
//   naive approve <number|id>    show one in full, open its page, and wait until you have answered there
//   naive approve <number|id> --no-wait   show it and its link, and end
//
// It reads NAIVE_APPROVE_URL (where the page is) and NAIVE_ACCESS (your key, or the one your AI has).
// There is no yes or no here. Whatever can type in your terminal, such as an AI, could type that too, and read any key or
// password kept or typed here. Your passkey cannot be read or typed, so the answer is given on the page, with it.
import { NodeTerminal } from "@effect/platform-node-shared";
import { Config, Effect, Layer, Redacted, Schedule, Terminal } from "effect";
import { FetchHttpClient, HttpClient, HttpClientRequest } from "effect/http";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import { err, out } from "../../core/effect/print.ts";
import { Process, NodeProcessLive } from "../../../../kernel/src/ports/process.ts";
import type { Field, Source, View, Waiting } from "./change.ts";

const LONG = 2000;
const setting = (name: string, says: string) => Config.String(name).pipe(Effect.mapError(() => new CannotRun({ message: `set ${name}: ${says}` })));

const ask = Effect.fnUntraced(function* <A>(path: string) {
  const base = yield* setting("NAIVE_APPROVE_URL", "the address of the approval page, such as http://localhost:4340");
  const key = yield* Config.Redacted("NAIVE_ACCESS").pipe(Effect.mapError(() => new CannotRun({ message: "set NAIVE_ACCESS: the key that says who you are" })));
  const unreached = (cause: unknown) => new CannotRun({ message: `Naive could not be reached at ${base}`, cause });
  const r = yield* HttpClient.execute(HttpClientRequest.get(new URL(path, base).href).pipe(HttpClientRequest.bearerToken(Redacted.value(key)))).pipe(Effect.mapError(unreached));
  const said = yield* r.json.pipe(Effect.mapError(unreached));
  if (r.status === 200) return said as A;
  const { why, message } = said as { why: string; message: string };
  return yield* new Refused({ rule: why, message });
});

/** Text from a record, set apart line by line, so it can never pass for a line of this command. */
const quoted = (lines: readonly string[]): string => lines.map((l) => (l.length > LONG ? `${l.slice(0, LONG)}\n(${l.length - LONG} more characters, on the page)` : l)).join("\n").split("\n").map((l) => `    | ${l}`).join("\n");
const fieldText = (f: Field): string => [`  ${f.field}`, ...(f.was ? [`    ${f.now ? "before" : "taken away"}`, quoted(f.was)] : []), ...(f.now ? [`    ${f.was ? "after" : "new"}`, quoted(f.now)] : [])].join("\n");
const one = (text: string): string => text.replaceAll("\n", " ");
const sourceText = (s: Source): string => s.is === "hidden" ? "  a record you may not see" : s.is === "missing" ? `  a record that does not exist: ${one(s.name)}` : `  ${one(s.kind)}: ${one(s.name)}, version ${s.was}${s.now > s.was ? `, which has changed since (now ${s.now})` : ""}`;
const title = (v: Waiting | View): string => `${v.isNew ? "Add" : "Change"} ${one(v.name)} (${one(v.kind)}, ${one(v.business)})`;
export const viewText = (v: View): string => [title(v), `Written by ${one(v.wroteBy)}, ${v.at.slice(0, 16).replace("T", " ")} UTC`, "", "What changes", ...(v.changes.length ? v.changes.map(fieldText) : ["  nothing: this is the record as it already is"]),
  ...(v.same.length ? ["", `What stays the same: ${v.same.map((f) => f.field).join(", ")}`] : []), "", "Written from", ...(v.from.length ? v.from.map(sourceText) : ["  it names no record it was written from"])].join("\n");
export const listText = (all: readonly Waiting[]): string => all.length ? all.map((w, i) => `${String(i + 1).padStart(2)}. ${title(w)}\n    written by ${one(w.wroteBy)}, ${w.at.slice(0, 16).replace("T", " ")} UTC`).join("\n") : "Nothing waits for you.";
const doneText = (v: View): string | null => v.standing.is === "answered" ? `${v.standing.by} said ${v.standing.answer}${v.standing.answer === "yes" ? ", and it is saved" : ", so nothing was changed"}.` : null;

const open = Effect.fnUntraced(function* (link: string) {
  const [command, args] = process.platform === "darwin" ? ["open", [link]] : process.platform === "win32" ? ["explorer", [link]] : ["xdg-open", [link]];
  yield* (yield* Process).run({ feature: "naive approve", command, args }).pipe(Effect.ignore, Effect.forkDetach);
});

export const approve = Effect.fn("naive.approve")(function* (args: readonly string[], inTerminal: boolean) {
  const all = yield* ask<readonly Waiting[]>("/api/changes");
  let which = args.find((a) => !a.startsWith("--"));
  if (which === undefined) {
    yield* out(listText(all));
    if (all.length === 0) return;
    if (!inTerminal) return yield* out("\nTo see one: naive approve <number>");
    const terminal = yield* Terminal.Terminal;
    yield* terminal.display("\nWhich one? A number, or Enter to stop: ");
    which = (yield* terminal.readLine.pipe(Effect.orElseSucceed(() => ""))).trim();
    if (which === "") return;
  }
  const draft = /^\d{1,4}$/.test(which) ? all[Number(which) - 1]?.draft : which;
  if (draft === undefined) return yield* new Refused({ rule: "no-draft", message: `there is no number ${which}; ${all.length} wait for you` });
  const path = `/api/changes/${encodeURIComponent(draft)}`, view = yield* ask<View>(path), answered = doneText(view);
  yield* out(viewText(view));
  if (answered !== null) return yield* out(`\n${answered}`);
  if (view.notYours !== null) return yield* out(`\n${view.notYours}`);
  const link = new URL(`/approve/${view.draft}`, yield* setting("NAIVE_APPROVE_URL", "the address of the approval page")).href;
  yield* out(`\n${view.standing.is === "moved" ? "The record changed after this was written, so it can only be turned down.\n" : ""}Say yes or no on the page, with your passkey:\n  ${link}`);
  if (args.includes("--no-wait") || !inTerminal) return;
  yield* open(link);
  yield* err("Waiting for your answer. Control C stops waiting; the change goes on waiting for you.");
  const end = yield* ask<View>(path).pipe(Effect.repeat({ schedule: Schedule.spaced("1 second"), until: (v) => v.standing.is === "answered" }));
  yield* out(`\n${doneText(end)}`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const { runMain } = await import("../../../../kernel/src/ports/run.ts");
  await runMain(approve(process.argv.slice(2), process.stdin.isTTY === true).pipe(Effect.provide(Layer.mergeAll(FetchHttpClient.layer, NodeProcessLive, NodeTerminal.layer)), Effect.scoped) as never);
}
