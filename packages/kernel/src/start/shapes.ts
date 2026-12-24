// Two shapes of `start`, as types with no bodies, and the same tiny app written on each. Design only: the one that is
// kept replaces this file.
import type { KeyObject } from "node:crypto";
import { Context, Effect, type Layer, type Scope } from "effect";
import type { Reader, Time, View } from "../client/index.ts";
import type { act } from "../durable/durable.ts";
import type { Envelope } from "../ports/timeline.ts";
import type { Projection } from "../projections/projection.ts";
import type { Product } from "../registry/kind-registry.ts";
import type { NotDone, Lost } from "../durable/durable.ts";
import { program, type Program } from "../runs/program.ts";

type Act = ReturnType<typeof act>;
interface Known { readonly actor: string; readonly as: Envelope["entryclass"]; readonly publicKey: KeyObject }
export declare const sign: (who: string, event: string) => Effect.Effect<Envelope>;
export class Library extends Context.Service<Library, { readonly reserve: (book: string) => Effect.Effect<void, NotDone | Lost> }>()("shapes/Library") {}
export const Reserve = program("shapes/Reserve", Library);
export declare const books: Product;
export declare const page: Projection;
export declare const shelf: Layer.Layer<Library>;
export declare const known: readonly Known[];

// ---------------------------------------------------------------- A: a plugin. The runtime is a layer the app adds to its own

/** The app is an Effect program that asks for the kernel's services. The runtime is the layer that gives them, and the app adds its own beside it. */
export declare namespace A {
  type Kernel = Effect.Services<Act>;
  type Programs<N> = Layer.Layer<never, never, N | Kernel>;
  const body: <N>(p: Program<string, N>, run: (node: string) => Effect.Effect<void, NotDone | Lost, N>) => Programs<N>;
  const start: <N>(app: { readonly name: string; readonly products: readonly Product[]; readonly pages: readonly Projection[]; readonly programs: Programs<N> }) => Layer.Layer<Kernel, Error, "a host's ports" | N>;
  const folder: (at: { readonly dir: string; readonly keys: string; readonly signers: readonly Known[] }) => Layer.Layer<"a host's ports">;
  const act: (e: Envelope) => Act;
  const look: (reader: Reader | null, time?: Time) => Effect.Effect<View, Error, Kernel>;
  const provide: <A, E, R, R2>(self: Layer.Layer<A, E, R>, with_: Layer.Layer<R, never, R2>) => Layer.Layer<A, E, R2>;
}
export const onA = () => {
  const { act, body, folder, look, provide, start } = A;
  const app = start({ name: "reading", products: [books], pages: [page], programs: body(Reserve, (node) => Library.use((l) => l.reserve(node))) });
  const running = provide(app, folder({ dir: "here", keys: "there", signers: known }) as Layer.Layer<"a host's ports" | Library, never, Library>);
  return Effect.gen(function* () {
    yield* act(yield* sign("ada", "add"));
    return (yield* look({ actor: "ada", as: "act" })).node("book/1");
  }).pipe(Effect.provide(provide(running, shelf)));
};

// ---------------------------------------------------------------- B: a value handed over. The runtime owns everything, the app gets two verbs back

/** The app is a value with nothing running in it. The host is a value too, and it must offer what the app's programs name. `start` gives back a handle, and there is no other way to it. */
export declare namespace B {
  interface Body<N> { readonly program: Program<string, unknown>; readonly run: (node: string) => Effect.Effect<void, NotDone | Lost, N> }
  interface App<B extends Body<unknown>> { readonly name: string; readonly products: readonly Product[]; readonly programs: readonly B[]; readonly pages: readonly Projection[] }
  type Needs<B> = B extends Body<infer N> ? N : never;
  interface Host<N> { readonly signers: readonly Known[]; readonly services: Layer.Layer<N> }
  interface Running { readonly act: (e: Envelope) => Effect.Effect<Effect.Success<Act>, Effect.Error<Act>>; readonly look: (reader: Reader | null, time?: Time) => Effect.Effect<View, Error> }
  const body: <N>(p: Program<string, N>, run: (node: string) => Effect.Effect<void, NotDone | Lost, NoInfer<N>>) => Body<N>;
  const start: <B extends Body<unknown>>(app: App<B>, host: Host<Needs<B>>) => Effect.Effect<Running, Error, Scope.Scope>;
  const folder: <N>(at: { readonly dir: string; readonly keys: string; readonly signers: readonly Known[]; readonly services: Layer.Layer<N> }) => Host<N>;
}
export const onB = Effect.gen(function* () {
  const { body, folder, start } = B;
  const app = { name: "reading", products: [books], pages: [page], programs: [body(Reserve, (node) => Library.use((l) => l.reserve(node)))] };
  const m = yield* start(app, folder({ dir: "here", keys: "there", signers: known, services: shelf }));
  yield* m.act(yield* sign("ada", "add"));
  return (yield* m.look({ actor: "ada", as: "act" })).node("book/1");
});
