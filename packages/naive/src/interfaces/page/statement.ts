// What the page and its server say to each other, and what is kept of an answer: one answer to one question, with the question
// as the server showed it. Pure.
import { Schema } from "effect";

/** Where passkeys are used: the page's own address, and the domain they belong to. */
export type Site = { readonly origin: string; readonly domain: string };
export const siteOf = (origin: string): Site => ({ origin: new URL(origin).origin, domain: new URL(origin).hostname });
const Word = Schema.Literals(["yes", "no", "retry", "end"]);
export type Word = typeof Word.Type;
const text = (most: number) => Schema.String.check(Schema.isMaxLength(most));
/** What the page sends when a button is pressed: an id for this press, the answer, each field that was filled in or changed, and which sight of the question it is about. */
export const Pressed = Schema.Struct({ id: Schema.String.check(Schema.isUUID()), answer: Word, changes: Schema.Array(Schema.Tuple([text(300), text(10_000)])).check(Schema.isMaxLength(200)), why: Schema.NullOr(text(2000)), seen: text(64) });
export type Pressed = typeof Pressed.Type;
/** One thing a person may fill in. `many` takes one entry a line. */
export type Field = { readonly at: string; readonly label: string; readonly means: string | null; readonly needed: boolean; readonly many: boolean; readonly options: readonly string[] | null; readonly now: string };
export type Button = { readonly answer: Word; readonly label: string };
/** A question as its person reads it. */
export type Shown = {
  readonly code: string; readonly business: string; readonly process: string; readonly about: string | null; readonly since: string;
  readonly text: string; readonly name: string | null; readonly lines: readonly string[]; readonly waits: readonly string[];
  /** `letter` is somebody's own words, shown in a frame, so that nobody takes what Naive says about them, `notes`, for a part of them. */
  readonly letter: boolean; readonly notes: readonly string[];
  /** Why their last answer was not taken, and the day they put it off. */
  readonly back: string | null; readonly later: string | null;
  readonly fields: readonly Field[]; readonly why: "none" | "may" | "must"; readonly buttons: readonly Button[];
};
export type Waiting = { /** Where on the page it is. */ readonly at: string; readonly code: string; readonly business: string; readonly process: string; readonly about: string | null; readonly asks: string };
/** An answer as it is kept. `shown` is the question as the server had it then, not what the browser sent. */
export type Statement = Pressed & { readonly v: 2; readonly business: string; readonly code: string; readonly person: string; readonly shown: Shown; readonly at: string };
/** An answer to a mail as it is kept: `covers` is the hash of all of it as it stood in Gmail then, and none of its words. */
export type MailStatement = Omit<Statement, "shown"> & { readonly covers: string };
/** What stands at an address: a question to answer, an answer this person gave there, or nothing that is theirs. `more` is what else waits for them. */
export type Look = { readonly more: readonly Waiting[] } & (
  | { readonly is: "open"; readonly question: Shown; readonly seen: string }
  | { readonly is: "answered"; readonly id: string; readonly told: Told }
  | { readonly is: "nothing" });
/** What became of an answer. `working` means it was handed over and the run has not said yet. */
export const Came = Schema.Struct({ is: Schema.Literals(["taken", "not-taken"]), says: Schema.String });
export type Came = typeof Came.Type;
export type Told = Came | { readonly is: "working" };

/** What a person may do with an outside account here. */
export const Wish = Schema.Struct({ does: Schema.Literals(["connect", "disconnect"]), business: text(200), connection: Schema.NullOr(text(200)) });
export type Wish = typeof Wish.Type;
/** One mailbox slot of a business: whether this person's account is connected there, and which one it is, as the service itself says. */
export type Account = { readonly business: string; readonly called: string; readonly connection: string | null; readonly is: "none" | "connected" | "broken" | "unknown"; readonly account: string | null };
/** Where the person goes on to sign in. The address holds a secret, so it goes to their browser and nowhere else. */
export type GoSignIn = { readonly connection: string; readonly url: string };
export type Joined = { readonly is: "connected"; readonly account: string } | { readonly is: "waiting" | "expired" };
