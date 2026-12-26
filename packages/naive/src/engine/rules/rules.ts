// Reads a file of rules in SHACL (EE-550) and refuses one that could never find anything. rudof is the engine, inside the program itself.
//
//   rules.ttl -> readRules -> BadRules, with everything that is wrong at once
//                          -> Rules: what each rule is called and says, and which fields it asks for
//
// Naive runs the parts of SHACL that were compared with Apache Jena, and refuses every other by its name.
import { Data, Effect } from "effect";

/** What the names of records, types and fields begin with in a file of rules. */
export const BASE = "https://naive.example/";
/** Which fields the rules ask for, by record type. Nothing else is read. */
export type Asks = Readonly<Record<string, readonly string[]>>;
export interface Rule { readonly name: string; readonly says: string; readonly must: boolean }
export interface Rules {
  readonly text: string;
  /** Made from the text, so any change to a file of rules is a new version. */
  readonly version: string;
  readonly asks: Asks;
  /** By the name of the rule, and by the name of each part of one, because the engine reports the part. */
  readonly byShape: ReadonlyMap<string, Rule>;
}
/** A file of rules that Naive does not run, with every reason. */
export class BadRules extends Data.TaggedError("BadRules")<{ readonly problems: readonly string[]; readonly message: string }> {}

const notWritten = "the body is not written yet";

/** Reads a file of rules. `fields` are the fields there are, by record type; without them, none is looked up. */
export const readRules = Effect.fn("rules.readRules")(function* (_text: string, _fields?: Asks): Effect.fn.Return<Rules, BadRules> {
  return yield* new BadRules({ problems: [notWritten], message: notWritten });
});
