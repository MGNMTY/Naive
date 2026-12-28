// Who gave each reason on a decision written through the router (EE-031, EE-683). The rule is pure (namedGivers in
// engine/reasons.ts); this reads what it judges from: the decision as it stands and the agent's draft a person accepts.

import { Effect } from "effect";
import { VentureFs } from "../core/effect/fs.ts";
import { actingAgent, type EntryAgent } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { draftFile } from "../engine/gate-drafts.ts";
import { giversOn, namedGivers } from "../engine/reasons.ts";

type Fields = Record<string, unknown>;

/** A decision's file as a record, or nothing when it is not there or is no record. */
const recordAt = Effect.fnUntraced(function* (path: string) {
  const fs = yield* VentureFs;
  const text = yield* Effect.orElseSucceed(fs.readText(path), () => "null");
  const read = yield* Effect.orElseSucceed(Effect.try((): unknown => JSON.parse(text)), () => null);
  return typeof read === "object" && read !== null && !Array.isArray(read) ? [read as Fields] : [];
});

/** The decision as it is written, each reason with who gave it. A reason in an agent's draft stays the agent's when a
 *  person accepts the draft. For a decision kept in another source, what stands there is not read, so no reason names anybody. */
export const reasonGiversEffect = Effect.fnUntraced(function* ({ dir, file, rec, agent, remote, derived_from }: { dir: string; file: string; rec: Fields; agent: EntryAgent; remote: boolean; derived_from: readonly string[] | undefined }) {
  if (remote) return namedGivers(rec, [{ reasons: [...giversOn([rec]).keys()].map((claim) => ({ claim })) }], { kind: "agent" });
  const drafts = (derived_from ?? []).filter((d) => d.startsWith(draftFile(file)));
  const from = yield* Effect.forEach([file, ...drafts], (f) => recordAt(ventureFile(dir, f)));
  const person = agent.kind === "person" && !actingAgent(agent.id);
  return namedGivers(rec, from.flat(), { kind: person ? "person" : "agent", ...(agent.id ? { id: agent.id } : {}) });
});
