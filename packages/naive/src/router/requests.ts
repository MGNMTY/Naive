// The second ask for a record already asked for, at the router (B8 sections 4.1 and 7.1, EE-345, model ImportRequest.tla,
// OneRequest). Every write of operations/requests/<id> passes through here, after the schema and before its lifecycle.
// A request's id is its key, so an ask under an id that is taken joins the request that is there and never writes over
// it. How a second ask joins is pure and lives in packages/naive/src/records/request-join.ts. This file reads the stored
// request through the store and names the version it read as the write's base, so two asks at once never write over
// each other. An ask the gate holds joins the one that already waits as a draft the same way (joinHeldRequestEffect).
// A process that puts new facts in a request it raised corrects it instead, which only the runner can say (`corrects`).

import { basename } from "node:path";
import { Effect } from "effect";
import type { IoError, NotFound } from "../core/effect/errors.ts";
import type { ProgramRun } from "../core/effect/program-run.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { correctRequest, joinRequest } from "../records/request-join.ts";
import type { Request } from "../records/types/records.d.ts";
import { readItem } from "./write-effects.ts";
import type { Store } from "./router.ts";

type RequestWrite = { store: Store; file: string; input: Request; person: boolean; run: ProgramRun | null };
type HeldRequest = { dir: string; draft: string; input: Request; run: ProgramRun | null };
type Refused = { ok: false; error: string; record?: undefined };
type Ruled = Refused | { ok: true; record: Request; base: string | null };

/** What an ask leaves when a request is there: the process that raised it corrects it, also when its step runs again (./README.md), and every other ask joins it. */
const askedAgain = (first: Request, ask: Request, run: ProgramRun | null): Request => (run?.corrects || (run?.beside && ask.from === first.from) ? correctRequest(first, ask) : joinRequest(first, ask, run?.run ?? null));

const anotherRecord = (first: Request, ask: Request): Refused => ({ ok: false, error: `${first.id} already asks for ${first.wants}, raised by ${first.from}, and this asks for ${ask.wants}: raise it under another id` });

/**
 * The rule for one router write of a request: the record to write and the version it was worked out from (null for a new
 * one), or why it is refused. A person's write is taken as it is, because a person edits a request's words and answers
 * it. So is a write that asks for nothing, or that asks for what is already answered: the request lifecycle judges both.
 * A step that runs again writes the new version of the request it raised itself.
 */
export const requestWriteRuleEffect = Effect.fnUntraced(function* ({ store, file, input, person, run }: RequestWrite): Effect.fn.Return<Ruled> {
  const id = basename(file, ".json");
  if (input.id !== id) return { ok: false, error: `${file} holds request ${id}, not ${input.id}: a request's id is its file name, and one id has one file` };
  const read = yield* Effect.result(readItem(store, file));
  if (read._tag === "Failure") return { ok: false, error: read.failure.message };
  if (!read.success) return { ok: true, record: input, base: null };
  const base = read.success.version ?? null;
  let first: Request;
  try { first = JSON.parse(read.success.content) as Request; } catch { return { ok: false, error: `${file} does not parse, so the request that is there cannot be read: fix the file before writing it` }; }
  if (person || input.status !== "requested" || first.status !== "requested") return { ok: true, record: input, base };
  if (input.wants !== first.wants) return anotherRecord(first, input);
  return { ok: true, record: askedAgain(first, input, run), base };
});

/**
 * The request to hold when the gate holds an ask, joined to the one that already waits as a draft, or null when none
 * waits or the two are not both asks. The caller holds the draft's lock from here until the draft is written.
 */
export const joinHeldRequestEffect = Effect.fnUntraced(function* ({ dir, draft, input, run }: HeldRequest): Effect.fn.Return<Refused | { ok: true; record: Request } | null, IoError | NotFound, "kernel/Files"> {
  const fs = yield* VentureFs, at = ventureFile(dir, draft);
  if (input.status !== "requested" || !(yield* fs.exists(at))) return null;
  let first: Request;
  const waits = yield* fs.readText(at);
  try { first = JSON.parse(waits) as Request; } catch { return { ok: false, error: `${draft} does not parse, so the request that waits cannot be read: fix or discard the draft before asking again` }; }
  if (first.status !== "requested") return null;
  return input.wants === first.wants ? { ok: true, record: askedAgain(first, input, run) } : anotherRecord(first, input);
});
