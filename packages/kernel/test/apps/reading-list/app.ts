// The whole application: a list of books somebody wants to read. It has one program (it asks the library to keep a
// book), one kind (a book) and one page (the list, for anybody). It imports effect and the kernel's one way in and
// nothing else, so whatever it does it does through the runtime.
import { Context, type Effect, Schema } from "effect";
import { app, does, none, product, program, type EventSpec, type KindId, type Lost, type NodeKind, type NotDone, type Projection } from "../../../src/index.ts";

// ---- A program: work outside. It names the service it needs, and never says where that service comes from.
export class Library extends Context.Service<Library, {
  readonly reserve: (title: string) => Effect.Effect<void, NotDone | Lost>;
  /** Null while the library does not say. */
  readonly holds: (title: string) => Effect.Effect<boolean | null>;
  readonly letGo: (title: string) => Effect.Effect<void>;
}>()("reading-list/Library") {}
const Reserve = program("reading-list/Reserve", Library);

// ---- A kind: what a book on the list can be, who moves it from one to the next, and which move starts the program.
const Wanted = Schema.Struct({ title: Schema.NonEmptyString }), Finished = Schema.Struct({});
const person = <P>(why: string, says: Schema.Codec<P>): EventSpec<P> => {
  const read = Schema.decodeUnknownResult(says, { onExcessProperty: "error" });
  // `hold`: when an agent asks for it, it waits for a person.
  return { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse: (raw) => { const got = read(raw); return got._tag === "Success" ? { ok: true, value: got.success } : { ok: false, why: got.failure.message }; } };
};
const book: NodeKind<"absent" | "wanted" | "read", { readonly title?: string }, { want: typeof Wanted.Type; finish: typeof Finished.Type }> = {
  id: "book" as KindId, source: "events", visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, wanted: { stage: "open" }, read: { stage: "done", absorbing: true } },
  initial: { s: "absent", data: {} },
  events: { want: person("a person puts a book on the list", Wanted), finish: person("only a person says they read it", Finished) },
  moves: [{ from: "absent", on: "want", to: "wanted" }, { from: "wanted", on: "finish", to: "read" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
  effects: [{ on: "want", program: Reserve, bound: { seconds: 30 }, undo: "compensated", approval: "none" }],
};

// ---- A page: what is kept written for somebody who reads it elsewhere. Made from the model each time, never read back.
const list: Projection = {
  name: "list", reader: null,
  show: ({ nodes }) => ({ "list.md": ["# To read", ...nodes("book").map(({ s, data }) => `- [${s === "read" ? "x" : " "}] ${String(data["title"])}`), ""].join("\n") }),
};

/** What is handed over. Nothing in it runs until a host starts it. */
export const readingList = app({
  products: [product("reading-list", [book])],
  programs: [does(Reserve, ({ data }, step) => {
    const title = String(data["title"]);
    return step({ name: "reserve", run: Library.use((l) => l.reserve(title)), happened: Library.use((l) => l.holds(title)), undo: Library.use((l) => l.letGo(title)) });
  })],
  pages: [list],
});
