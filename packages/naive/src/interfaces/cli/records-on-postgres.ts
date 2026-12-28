// The record commands a person types for a business whose records are on Postgres (../signed-in.ts). naive.ts and
// mentura.ts send every record command here then, because the folder it is typed in holds nothing of that business.
//
//   naive decisions [--json]                          the decisions that wait for a person, each with the command that gives each answer
//   naive decide <id> --by <you> [--answer "<text>"]  take one, once its id is typed again or given with --confirm
//   naive <record> read [--json]                      one record, such as strategy/problem, or every one of a type
//   naive <record> write --input <file.json> --as person --by <you>
//
// The key says who acts, so --by has to be their name, and an assistant's key takes no decision and writes nothing here.
// Every other record command is refused by name, so that nobody changes a folder and takes it for the business.

import { Effect } from "effect";
import { CannotRun, type NaiveError } from "../../core/effect/errors.ts";
import { readJson } from "../../core/effect/fs.ts";
import { out } from "../../core/effect/print.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { placeOf } from "../../engine/program/acts.ts";
import { Keeper } from "../../engine/program/keeper.ts";
import { optionsOf, withdrawnCandidate } from "../../engine/decision-candidates.ts";
import type { Rec } from "../../engine/program/program.ts";
import { onlyIdOf, routeOf } from "../../engine/program/records.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import type { DecisionRecord as Decision } from "../../records/types/records.d.ts";
import { resolve } from "../../records/routes/routes.ts";
import { versionOf } from "../../store/records.ts";
import type { Prompt } from "./at-terminal.ts";

const DECISIONS = placeOf(DecisionRecord);
const no = (message: string) => new CannotRun({ message });
const indent = (s: string, by = "  "): string => s.split("\n").map((l) => `${by}${l}`).join("\n");
const read = (dir: string, place: string) => Effect.flatMap(Keeper, (k) => k(dir).read(place));

/** What the flags of a command say. A flag with no word after it is on. Pure. */
const flagsOf = (args: readonly string[]) => {
  const words: string[] = [], flags = new Map<string, string>();
  for (let i = 0; i < args.length; i += 1) {
    const a = args[i]!, next = args[i + 1];
    if (!a.startsWith("--")) words.push(a);
    else if (next === undefined || next.startsWith("--") || a === "--json") flags.set(a.slice(2), "");
    else { flags.set(a.slice(2), next); i += 1; }
  }
  return { words, flags };
};

/** The person who acts, once the name they give is theirs. */
const personOf = Effect.fnUntraced(function* (dir: string, by: string | undefined): Effect.fn.Return<string, NaiveError, VentureServices> {
  if (!by?.trim()) return yield* no("say who you are: --by <your name>");
  const who = yield* (yield* Keeper)(dir).meant(by.trim());
  return "by" in who ? who.by : yield* no(`only a person does this: ${who.why}`);
});

/** Writes a record as the person, over the version that was read, so a change made meanwhile is refused and not lost. */
const write = Effect.fnUntraced(function* (dir: string, by: string, place: string, rec: Rec, was: Rec | undefined, task: string): Effect.fn.Return<void, NaiveError, VentureServices> {
  const keeper = (yield* Keeper)(dir), from = was ? [`${routeOf(place, rec.id)}@${versionOf(was.value)}`] : [];
  const did = yield* keeper.write({ run: "terminal", task, actor: by, person: by }, place, rec, from, []);
  if (did.ok === false) return yield* no(did.error ?? `${routeOf(place, rec.id)} was not written`);
});

const decisionText = (r: Rec): string => {
  const d = r.value as Partial<Decision>, options = optionsOf(d), because = (d.reasons ?? []).map((x) => x.claim);
  return [
    d.question ?? r.id, ...(because.length ? ["", "  It rests on:", ...because.map((x) => indent(x, "    "))] : []), ...(d.answer ? ["", `  The answer drafted for you: ${d.answer}`] : []), "",
    ...(options.length ? options : [d.answer ?? "<your answer>"]).map((x) => `  naive decide ${r.id} --by <you> --answer ${JSON.stringify(x)}`),
  ].join("\n");
};

const decisions = Effect.fnUntraced(function* (dir: string, json: boolean): Effect.fn.Return<void, NaiveError, VentureServices> {
  const open = (yield* read(dir, DECISIONS)).filter((r) => r.value["status"] === "open");
  yield* out(json ? JSON.stringify({ decisions: open.map((r) => r.value) }, null, 2) : open.map(decisionText).join("\n\n") || "Nothing to decide now.");
});

const decide = Effect.fnUntraced(function* (dir: string, id: string | undefined, flags: ReadonlyMap<string, string>, ask: Prompt | null): Effect.fn.Return<void, NaiveError, VentureServices> {
  if (!id) return yield* no("name the decision: naive decide <id> --by <you> --answer \"<your answer>\". naive decisions lists them");
  const was = (yield* read(dir, DECISIONS)).find((r) => r.id === id), d = was?.value as Decision | undefined;
  if (!was || !d) return yield* no(`there is no decision ${id} that you may see`);
  const by = yield* personOf(dir, flags.get("by")), answer = flags.get("answer") || d.answer;
  if (d.status !== "open" && d.status !== "deferred") return yield* no(`${id} is already ${d.status}. On Postgres this command answers a decision once, and nothing was changed`);
  if (!answer) return yield* no(`${id} has no answer drafted, so give yours: --answer "<your answer>"`);
  if (withdrawnCandidate(d, answer)) return yield* no(`${answer} was withdrawn from ${id}. Choose one of ${optionsOf(d).join(", ") || "your own words"}`);
  const confirm = flags.has("confirm") ? flags.get("confirm") : (yield* out(`${d.question}\n  your answer: ${answer}\nThis is a decision: it unlocks what waits on it.`), ask ? yield* ask(`Type ${id} to confirm: `) : null);
  if (confirm?.trim() !== id) return yield* no(`not decided. Give the decision's id again to confirm: --confirm ${id}`);
  const signed = yield* (yield* Keeper)(dir).signed(was.value, { ...d, status: "decided", answer }, by);
  if (signed.ok === false) return yield* no(signed.error);
  yield* write(dir, by, DECISIONS, { id, value: { ...signed.result } }, was, "decide");
  yield* out(flags.has("json") ? JSON.stringify({ decided: id, answer }) : `Decided: ${d.question}\n  ${answer}\nThe process that asked goes on when it is run again.`);
});

/** The record type and id a command names, such as strategy/problem or support/cases/case-one. The id is null for the whole type. */
const recordAt = Effect.fnUntraced(function* (at: string) {
  const { r } = resolve(at);
  if (r?.kind !== "record" || "view_of" in r) return yield* no(`${at} names no record. naive routes lists them`);
  const only = onlyIdOf(at);
  if (only !== null) return { place: at, id: only };
  return r.collection === "list" ? { place: at, id: null } : { place: at.slice(0, at.lastIndexOf("/")), id: at.slice(at.lastIndexOf("/") + 1) };
});

const readOne = Effect.fnUntraced(function* (dir: string, at: string): Effect.fn.Return<void, NaiveError, VentureServices> {
  const { place, id } = yield* recordAt(at), all = yield* read(dir, place), one = all.find((r) => r.id === id);
  if (id !== null && !one) return yield* no(`there is no ${at} that you may see`);
  yield* out(JSON.stringify(id === null ? all.map((r) => r.value) : one!.value, null, 2));
});

const writeOne = Effect.fnUntraced(function* (dir: string, at: string, flags: ReadonlyMap<string, string>): Effect.fn.Return<void, NaiveError, VentureServices> {
  const { place, id } = yield* recordAt(at), input = flags.get("input");
  if (id === null) return yield* no(`name the one to write: naive ${at}/<id> write --input <file.json> --as person --by <you>`);
  if (flags.get("as") !== "person") return yield* no("on Postgres this command writes for a person: add --as person --by <your name>");
  if (!input) return yield* no("say what to write: --input <file.json>");
  if (place === DECISIONS) return yield* no("a decision is taken with naive decide, and a process opens it");
  const by = yield* personOf(dir, flags.get("by")), value = yield* readJson(input);
  if (typeof value !== "object" || value === null || Array.isArray(value)) return yield* no(`${input} does not hold one record`);
  yield* write(dir, by, place, { id, value: value as Rec["value"] }, (yield* read(dir, place)).find((r) => r.id === id), "write");
  yield* out(`Written: ${at}, by ${by}.`);
});

/** One record command, for whoever holds the key, and its exit code. */
export const recordsOnPostgres = Effect.fn("cli.recordsOnPostgres")(function* (dir: string, args: readonly string[], ask: Prompt | null): Effect.fn.Return<number, NaiveError, VentureServices> {
  const { words, flags } = flagsOf(args), [cmd = "", action] = words;
  if (cmd === "decisions" && action === undefined) yield* decisions(dir, flags.has("json"));
  else if (cmd === "decide") yield* decide(dir, action, flags, ask);
  else if (action === "read") yield* readOne(dir, cmd);
  else if (action === "write") yield* writeOne(dir, cmd, flags);
  else return yield* no(`naive ${words.join(" ")} does not work on Postgres yet, and nothing was changed. This business is kept there, not in this folder`);
  return 0;
});
