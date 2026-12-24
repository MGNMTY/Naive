// The question a person's passkey answers: yes or no to one draft, as they saw it. The passkey signs the hash of these
// words as its challenge (WebAuthn level 3), so its answer is good for this draft, this answer and this sight of it alone. Pure.
import { createHash } from "node:crypto";
import { Schema } from "effect";
import { canon } from "../../store/postgres/records.ts";

/** Where passkeys are used: the page's own address, and the domain they belong to. */
export type Site = { readonly origin: string; readonly domain: string };
/** How long a person has between pressing a button and touching their passkey. */
export const QUESTION_MINUTES = 5;

export const Statement = Schema.Struct({
  v: Schema.Literal(1), question: Schema.String, business: Schema.String, draft: Schema.String, person: Schema.String,
  answer: Schema.Literals(["yes", "no"]), why: Schema.NullOr(Schema.String), seen: Schema.String, asked: Schema.String,
});
export type Statement = typeof Statement.Type;
export const challengeOf = (s: Statement): string => createHash("sha256").update(canon(s)).digest("base64url");

/** What the page sends when a button is pressed. */
export const Asked = Schema.Struct({ answer: Schema.Literals(["yes", "no"]), why: Schema.NullOr(Schema.String.check(Schema.isMaxLength(2000))), seen: Schema.String });
export type Asked = typeof Asked.Type;
/** What a browser gives back once a passkey was used, as `PublicKeyCredential.toJSON` writes it. */
export const Credential = Schema.Struct({
  id: Schema.String, rawId: Schema.String, type: Schema.Literal("public-key"), clientExtensionResults: Schema.Struct({}),
  response: Schema.Struct({ clientDataJSON: Schema.String, authenticatorData: Schema.String, signature: Schema.String }),
});
export type Credential = typeof Credential.Type;
export const Answered = Schema.Struct({ question: Schema.String.check(Schema.isUUID()), credential: Credential });
export type Answered = typeof Answered.Type;
/** What the page hands to the browser. */
export type Options = { readonly question: string; readonly publicKey: { readonly challenge: string; readonly rpId: string; readonly timeout: number; readonly userVerification: "required"; readonly allowCredentials: readonly { readonly type: "public-key"; readonly id: string }[] } };
