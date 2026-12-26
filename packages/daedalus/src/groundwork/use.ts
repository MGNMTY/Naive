// A use: what a real person does with the thing, step by step, and what they should see.
// It is written before the design, so it fails today and passes when the thing is built. run-use.ts plays it and writes
// the recording; check-groundwork.ts refuses a design that has none. Pure: no I/O.
import { type Effect, Schema, type Scope } from "effect";
import type { CoreServices } from "../../../kernel/src/ports/run.ts";
import type { KernelError } from "../../../kernel/src/ports/errors.ts";

/** What the person should see after a step. Every line given has to hold. */
export const Sees = Schema.Struct({
  exit: Schema.optionalKey(Schema.Number),
  words: Schema.optionalKey(Schema.Array(Schema.String)),
  not: Schema.optionalKey(Schema.Array(Schema.String)),
});

const common = {
  /** What the person is doing, in their words. */
  says: Schema.String,
  /** The layers this step reaches, by the names in ../standard/. */
  at: Schema.Array(Schema.String),
  sees: Sees,
  /** Names a part of what was seen, such as a question's code, so a later step can say {name}. {folder} and {database} are there from the start. One group in the pattern. */
  keep: Schema.optionalKey(Schema.Struct({ name: Schema.String, from: Schema.String })),
};
/** An answer typed when the program asks. */
const Answer = Schema.Struct({ when: Schema.String, type: Schema.String });
const Doing = Schema.Union([
  Schema.TaggedStruct("Click", { button: Schema.String }),
  Schema.TaggedStruct("Fill", { label: Schema.String, text: Schema.String }),
]);

export const Step = Schema.Union([
  /** Types a command. With answers it runs at a real terminal, and each answer is typed when its words appear. */
  Schema.TaggedStruct("Type", { ...common, command: Schema.Array(Schema.String), answers: Schema.optionalKey(Schema.Array(Answer)) }),
  /** Opens a page in a browser, does things on it, and keeps a picture. */
  Schema.TaggedStruct("Open", { ...common, path: Schema.String, does: Schema.optionalKey(Schema.Array(Doing)) }),
  /** Reads what Postgres really holds. `words` are matched against the rows as CSV. */
  Schema.TaggedStruct("Row", { ...common, sql: Schema.String }),
  /** Kills the command with SIGKILL once it prints the words, or once the query returns a row. The next step looks at what is left. */
  Schema.TaggedStruct("Kill", {
    ...common, command: Schema.Array(Schema.String),
    halfway: Schema.Union([Schema.Struct({ prints: Schema.String }), Schema.Struct({ row: Schema.String })]),
  }),
]);
export type Step = typeof Step.Type;

/** Where the person is: a folder of their own, what the programs are told, the page's address and the database's. */
export interface World {
  readonly folder: string;
  readonly env: Readonly<Record<string, string>>;
  readonly page?: string;
  readonly database?: string;
}

/** What the runner makes fresh for each run and takes away after it: an empty folder, and an empty Postgres when the use reads rows. */
export type Given = Pick<World, "folder" | "database">;

export interface Use {
  readonly id: string;
  /** Who the person is, such as "a founder on the first day". A test person is called one. */
  readonly who: string;
  /** What they want, which is what the design is for. */
  readonly wants: string;
  /** Puts what the person has already into what the runner made, and says where the page is, if there is one. */
  readonly world: (_given: Given) => Effect.Effect<World, KernelError, CoreServices | Scope.Scope>;
  readonly steps: readonly [Step, ...Step[]];
}

export const Played = Schema.Struct({
  step: Schema.Literals(["Type", "Open", "Row", "Kill"]),
  says: Schema.String,
  at: Schema.Array(Schema.String),
  /** What was typed, opened or asked, as it was run. */
  did: Schema.String,
  exit: Schema.NullOr(Schema.Number),
  saw: Schema.String,
  picture: Schema.optionalKey(Schema.String),
  /** What should have been seen and was not. Empty when the step went as it should. */
  missing: Schema.Array(Schema.String),
});
export type Played = typeof Played.Type;

export const Recording = Schema.Struct({
  use: Schema.String, who: Schema.String, wants: Schema.String,
  /** The commit the code was at. `changed` says files differed from it. */
  commit: Schema.String, changed: Schema.Boolean, at: Schema.String,
  steps: Schema.Array(Played),
});
export type Recording = typeof Recording.Type;

/** What a step should have shown and did not. Pure. */
export function missingFrom(sees: typeof Sees.Type, exit: number | null, saw: string): string[] {
  const flat = saw.replace(/\s+/g, " ");
  return [
    ...(sees.exit !== undefined && sees.exit !== exit ? [`exit ${sees.exit}, and it was ${exit ?? "killed"}`] : []),
    ...(sees.words ?? []).filter((w) => !flat.includes(w)).map((w) => `the words "${w}"`),
    ...(sees.not ?? []).filter((w) => flat.includes(w)).map((w) => `no "${w}", and it was there`),
  ];
}

/** `{name}` in a text, from what earlier steps kept. An unknown name stays as it is, so the recording shows it. Pure. */
export const filled = (text: string, kept: ReadonlyMap<string, string>): string => text.replace(/\{(\w+)\}/g, (all, name: string) => kept.get(name) ?? all);

/** What a person reads on the screen: no colours or other terminal codes. Pure. */
export const plain = (text: string): string => text.replace(new RegExp("\\u001b\\[[0-9;?]*[A-Za-z]", "g"), "").replace(/\r\n?/g, "\n").replace(new RegExp("[\\u0000-\\u0008\\u000b-\\u001f]", "g"), "");

/** Text a recording may hold: no folder, address or port of this one run. Pure. */
export function steady(text: string, world: World): string {
  let out = plain(text);
  for (const [real, name] of [[world.database, "<database>"], [world.page, "<page>"], [world.folder, "<folder>"]] as const) if (real) out = out.replaceAll(real, name);
  return out.trim();
}

/** The recording as a person reads it. Pure. */
export function asPage(r: Recording): string {
  const failed = r.steps.filter((s) => s.missing.length > 0).length;
  return [
    `# ${r.wants}`, "", `Who: ${r.who}. Code at \`${r.commit.slice(0, 10)}\`${r.changed ? ", with changes not committed" : ""}, on ${r.at.slice(0, 10)}. ${failed === 0 ? "Every step went as it should." : `${failed} of ${r.steps.length} steps did not go as they should.`}`, "",
    ...r.steps.flatMap((s, i) => [
      `## ${i + 1}. ${s.says}`, "", `Layers: ${s.at.join(", ")}. ${s.missing.length === 0 ? "As it should be." : `Missing: ${s.missing.join("; ")}.`}`, "",
      "```", `$ ${s.did}`, s.saw, ...(s.exit === null ? [] : [`(exit ${s.exit})`]), "```", "", ...(s.picture ? [`![${s.says}](./${s.picture})`, ""] : []),
    ]),
  ].join("\n");
}
