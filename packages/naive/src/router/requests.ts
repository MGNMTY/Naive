// The second ask for a record already asked for, at the router (B8 sections 4.1 and 7.1, EE-345, model ImportRequest.tla,
// OneRequest). Every write of operations/requests/<id> passes through here, after the schema and before its lifecycle.
// A request's id is its key, so an ask under an id that is taken joins the request that is there and never writes over
// it. How a second ask joins is pure and lives in packages/naive/src/records/request-join.ts. This file reads the stored
// request through the store and names the version it read as the write's base, so two asks at once never write over
// each other.

import { basename } from "node:path";
import { Effect } from "effect";
import { joinRequest } from "../records/request-join.ts";
import type { Request } from "../records/types/records.d.ts";
import { readItem } from "./write-effects.ts";
import type { Store } from "./router.ts";

type RequestWrite = { store: Store; file: string; input: Request; person: boolean; run: string | null };
type Ruled = { ok: false; error: string } | { ok: true; record: Request; base: string | null };

/**
 * The rule for one router write of a request: the record to write and the version it was worked out from (null for a new
 * one), or why it is refused. A person's write is taken as it is, because a person edits a request's words and answers
 * it. So is a write that asks for nothing, or that asks for what is already answered: the request lifecycle judges both.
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
  if (input.wants !== first.wants) return { ok: false, error: `${id} already asks for ${first.wants}, raised by ${first.from}, and this asks for ${input.wants}: raise it under another id` };
  return { ok: true, record: joinRequest(first, input, run), base };
});
