// What the page and its server say to each other, and the words a person's passkey signs: one answer to one question as they
// saw it. The passkey signs the hash of these words as its challenge (WebAuthn level 3), so its answer is good for this
// answer to this sight of the question and for nothing else. Pure.
import { createHash } from "node:crypto";
import { Schema } from "effect";

/** Where passkeys are used: the page's own address, and the domain they belong to. */
export type Site = { readonly origin: string; readonly domain: string };
export const siteOf = (origin: string): Site => ({ origin: new URL(origin).origin, domain: new URL(origin).hostname });
/** How long a person has between pressing a button and touching their passkey. */
export const TOUCH_MINUTES = 5;

const Word = Schema.Literals(["yes", "no", "retry", "end"]);
export type Word = typeof Word.Type;
const text = (most: number) => Schema.String.check(Schema.isMaxLength(most));
/** What the page sends when a button is pressed: the answer, each field that was filled in or changed, and which sight of the question it is about. */
export const Pressed = Schema.Struct({ answer: Word, changes: Schema.Array(Schema.Tuple([text(300), text(10_000)])).check(Schema.isMaxLength(200)), why: Schema.NullOr(text(2000)), seen: text(64) });
export type Pressed = typeof Pressed.Type;
export const Statement = Schema.Struct({ v: Schema.Literal(1), id: Schema.String, business: Schema.String, code: Schema.String, person: Schema.String, ...Pressed.fields, at: Schema.String });
export type Statement = typeof Statement.Type;
/** An answer to a mail, which also names the hash of all of the mail as it stood when it was shown. */
export const MailStatement = Schema.Struct({ ...Statement.fields, covers: text(64) });
/** The challenge for a statement, by its exact text as it is kept. */
export const challengeOf = (statement: string): string => createHash("sha256").update(statement).digest("base64url");

/** What a browser gives back once a passkey was used, as `PublicKeyCredential.toJSON` writes it. */
export const Touched = Schema.Struct({
  id: Schema.String.check(Schema.isUUID()),
  credential: Schema.Struct({
    id: text(2000), rawId: text(2000), type: Schema.Literal("public-key"), clientExtensionResults: Schema.Struct({}),
    response: Schema.Struct({ clientDataJSON: text(10_000), authenticatorData: text(10_000), signature: text(10_000) }),
  }),
});
export type Touched = typeof Touched.Type;
/** What the page hands to the browser. */
export type ToTouch = { readonly id: string; readonly publicKey: { readonly challenge: string; readonly rpId: string; readonly timeout: number; readonly userVerification: "required"; readonly allowCredentials: readonly { readonly type: "public-key"; readonly id: string }[] } };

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
