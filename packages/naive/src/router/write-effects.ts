// The router's write steps as Effects (EE-125, EE-161 phase 8). A record write checks its schema through RecordValidator
// (records/record-validator.ts), asks the gate through Gate (engine/gate-service.ts, from gate-hooks.ts), logs through
// Provenance (core/effect/provenance.ts) and reaches a source through its connector with readItem and writeItem, so a
// host or a test that provides another service changes what every router write does. router.ts runs its write path
// as one Effect built from these, and every caller in the router yields them, so none of them runs a runtime of its own.
import { Effect, Predicate } from "effect";
import { type NaiveError, VersionConflict } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { actingAgent, type EntryAgent } from "../core/provenance.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { draftFile } from "../engine/gate-drafts.ts";
import { giversOn, namedGivers } from "../records/reason-givers.ts";
import { RecordValidator } from "../records/record-validator.ts";
import { asNaive } from "../store/connectors/index.ts";
import type { Item, ReadStore, Store } from "./router.ts";

/**
 * Checks a record against a schema file through the RecordValidator in scope: null when it passes, else the text a
 * router answer shows (the validator's lines for a failed check, the reason for a checker that could not run).
 */
export const schemaFailureEffect = Effect.fnUntraced(function* (schema: string, value: unknown): Effect.fn.Return<string | null> {
  const v = yield* RecordValidator;
  return yield* v.validate(schema, value).pipe(
    Effect.as(null),
    Effect.catchTag("SchemaInvalid", (e) => Effect.succeed(e.errors.join("\n"))),
    Effect.catchTag("CannotRun", (e) => Effect.succeed(e.message)),
  );
});

/**
 * A connector's failure as a Naive error: a tagged error as it is (the contract's VersionConflict), any other value
 * that carries the contract's code "version-conflict" as a VersionConflict, and anything else as CannotRun with its
 * message (asNaive), so a router answer that quotes the message quotes the connector's words.
 */
const fromConnector = (path: string, base: string | null | undefined) => (e: unknown): NaiveError => {
  const n = asNaive(e);
  if (n._tag !== "CannotRun" || !Predicate.hasProperty(e, "code") || e.code !== "version-conflict") return n;
  return new VersionConflict(path, base ?? null, Predicate.hasProperty(e, "current") && typeof e.current === "string" ? e.current : null);
};

/** Reads one item through a store: the item, or null when it is missing. */
export const readItem = (store: ReadStore, file: string): Effect.Effect<Item | null, NaiveError> =>
  Effect.tryPromise({ try: () => store.read(file), catch: fromConnector(file, undefined) });

/** Writes one item through a store's connector, which decides how it lands (directly, as a pull request, or not at all). */
export const writeItem = (store: Store, file: string, content: string, opts?: Parameters<Store["write"]>[2]): Effect.Effect<Awaited<ReturnType<Store["write"]>>, NaiveError> =>
  Effect.tryPromise({ try: () => store.write(file, content, opts), catch: fromConnector(file, opts?.base) });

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
