// The mails of Naive's own that the page sends: a code to sign up with, or word that the address has an account.
// `terminal` prints each letter where the server runs, for trying the page on one's own machine and for its test. Nobody gets a mail that way.
//
// Not built: a service that carries them. Cloudflare's is the one chosen for Naive's own mail.
import { Context, Effect, Layer } from "effect";
import { type CannotRun, Refused } from "../../core/effect/errors.ts";
import { out } from "../../core/effect/print.ts";

export type Letter = { readonly to: string; readonly subject: string; readonly text: string };
/** `open` is whether a mail can be sent at all. Without one nobody can sign up. */
export type PostShape = { readonly open: boolean; readonly send: (_letter: Letter) => Effect.Effect<void, CannotRun | Refused> };
export const Post = Context.Service<"naive/PagePost", PostShape>("naive/PagePost");

export const NoPost = Layer.succeed(Post, { open: false, send: () => Effect.fail(new Refused({ rule: "outside", message: "Nobody can sign up here yet, because Naive cannot send mail from here." })) });
export const TerminalPost = Layer.succeed(Post, { open: true, send: ({ to, subject, text }) => out(`--- a letter to ${to} ---\n${subject}\n\n${text}\n--- end ---`) });

const NOT_YOU = "Nobody from Naive will ask you for this code. If you did not ask for it, somebody typed your address: do nothing, and nothing happens.";
export const codeLetter = (to: string, code: string): Letter => ({ to, subject: "Your Naive code", text: `Your Naive code is ${code}\n\nType it where you just asked for it. It works once, for 10 minutes.\n\n${NOT_YOU}` });
export const knownLetter = (to: string, page: string): Letter => ({ to, subject: "You have an account at Naive", text: `Somebody asked to sign up at Naive with this address. You have an account already, so there is no code.\n\nSign in with your passkey at ${page}\n\nIf it was not you, do nothing, and nothing happens.` });
