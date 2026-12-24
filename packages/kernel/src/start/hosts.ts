// The two hosts the kernel brings: a folder on one machine, and memory for tests.
//
//   <dir>/lines        the timeline
//   <dir>/saved-state  the last fold, a cache
//   <dir>/pages        what the application keeps written
//   <keys>             each person's key, and the key the host signs with
//
// The lines and the keys are all there is. The rest is made again from them. The keys are in another folder, because a copy
// of `dir` that held them would keep the words of somebody erased.

import { createPrivateKey, generateKeyPairSync, randomUUID, type KeyObject } from "node:crypto";
import { join, relative, resolve, sep } from "node:path";
import { Effect, Layer } from "effect";
import { layerMemory, type WorkflowEngine } from "effect/workflow/WorkflowEngine";
import { savedFile } from "../door/index.ts";
import { Refused } from "../ports/errors.ts";
import { nodeFs, NodeFs } from "../ports/fs.ts";
import { filesKeyring, memoryKeyring } from "../ports/keyring.ts";
import { filesTimeline } from "../ports/timeline-files.ts";
import { memoryTimeline } from "../ports/timeline-memory.ts";
import { StoreFailed } from "../ports/timeline.ts";
import { Projector } from "../projections/projection.ts";
import { filesProjector } from "../projections/projector-files.ts";
import type { Host, Kept } from "./start.ts";

/** What every host is told, beside the services. */
type Told = Pick<Host<never>, "source" | "signers" | "limits" | "peers">;
/** The outside world its programs reach. Only an application whose programs need nothing may leave it out. */
type Reaches<N> = [N] extends [never] ? { readonly services?: Layer.Layer<never> } : { readonly services: Layer.Layer<N> };
const host = <N, E>({ source, signers, limits, peers, services }: Told & { readonly services?: Layer.Layer<never> | Layer.Layer<N> }, kept: Effect.Effect<Kept, E>): Host<N, E> =>
  ({ source, signers, ...(limits ? { limits } : {}), ...(peers ? { peers } : {}), services: (services ?? Layer.empty) as Layer.Layer<N>, kept });

export interface Folder { readonly dir: string; readonly keys: string; /** What remembers how far outside work got when the process dies. Left out, one that forgets, and then work cut off is asked about and not run again. */ readonly engine?: Layer.Layer<WorkflowEngine> }

const KEY = "host.pem";
/** The key this host signs with, made at its first start. Linked and never written over, so of two first starts both take the one that landed. */
const hostKey = Effect.fnUntraced(function* (keys: string) {
  const failed = Effect.mapError((cause: unknown) => new StoreFailed({ op: "the host's key", cause })), path = join(keys, KEY), draft = join(keys, `.${randomUUID()}`);
  if (!(yield* nodeFs.exists(path))) {
    yield* nodeFs.writePrivate(draft, generateKeyPairSync("ed25519").privateKey.export({ type: "pkcs8", format: "pem" }) as string).pipe(failed);
    yield* nodeFs.link(draft, path).pipe(Effect.catch((e) => Effect.flatMap(nodeFs.exists(path), (there) => (there ? Effect.void : Effect.fail(e)))), failed, Effect.ensuring(Effect.ignore(nodeFs.remove(draft))));
  }
  const pem = yield* nodeFs.readText(path).pipe(failed);
  return yield* Effect.try({ try: (): KeyObject => createPrivateKey(pem), catch: () => new StoreFailed({ op: "the host's key", cause: `${path} holds no key` }) });
});

const within = (inner: string, outer: string): boolean => { const way = relative(resolve(outer), resolve(inner)); return way === "" || (way !== ".." && !way.startsWith(`..${sep}`)); };

/** A folder on one machine. Started again over the same two folders, it is the same model. */
export const folder = <N = never>(told: Told & Reaches<N> & Folder): Host<N, StoreFailed | Refused> => host<N, StoreFailed | Refused>(told, Effect.gen(function* () {
  const { dir, keys, engine = layerMemory } = told;
  if (within(keys, dir)) return yield* new Refused({ rule: "keys-apart", message: `the keys are in ${keys}, which a copy of ${dir} would carry with it`, hint: "give them a folder of their own" });
  const receipts = yield* hostKey(keys), signs = { source: told.source, key: receipts };
  return {
    receipts, engine, saved: savedFile(nodeFs, join(dir, "saved-state")), keys: yield* filesKeyring(keys).pipe(Effect.provide(NodeFs)),
    timeline: Layer.provide(filesTimeline(join(dir, "lines"), { signs }), NodeFs), projector: Layer.provide(filesProjector(join(dir, "pages")), NodeFs),
  };
}));

const memoryProjector = Layer.sync(Projector, () => {
  const kept = new Map<string, Map<string, string>>(), of = (name: string) => { if (!kept.has(name)) kept.set(name, new Map()); return kept.get(name)!; };
  return { kept: (name) => Effect.sync(() => new Map(of(name))), put: (name, path, text) => Effect.sync(() => { if (text === null) of(name).delete(path); else of(name).set(path, text); }) };
});
/** Nothing outlives the process. */
export const memory = <N = never>(told: Told & Reaches<N>): Host<N> => host<N, never>(told, Effect.sync(() => ({
  receipts: generateKeyPairSync("ed25519").privateKey, engine: layerMemory, saved: { read: Effect.succeed(null), write: () => Effect.void }, keys: memoryKeyring(), timeline: memoryTimeline(), projector: memoryProjector,
})));
