// The mail port. The platform sends one kind of mail today, a sign-in code, through one method. The live layer is
// Cloudflare Email Service's `send_email` binding (D13). SendGrid is the named backup and is not built.
import { Context, Data, Effect, Layer, Redacted } from "effect";

/** A mail could not be handed over. The cause is kept off the message, because a vendor may repeat the address in it. */
export class MailNotSent extends Data.TaggedError("MailNotSent")<{ readonly message: string }> {}

export type Letter = { readonly to: Redacted.Redacted<string>; readonly subject: string; readonly text: string };
export type MailShape = { readonly send: (letter: Letter) => Effect.Effect<void, MailNotSent> };
export class Mail extends Context.Service<Mail, MailShape>()("hosted/Mail") {}

/** The part of the `send_email` binding's shape this layer uses (developers.cloudflare.com/email-service, read 2026-12-23). */
export type EmailBinding = { readonly send: (message: { readonly from: { readonly email: string; readonly name: string }; readonly to: string; readonly subject: string; readonly text: string }) => Promise<unknown> };

/** Mail through Cloudflare Email Service. */
export const CloudflareMail = (binding: EmailBinding, from: string): Layer.Layer<Mail> =>
  Layer.succeed(Mail, {
    send: ({ to, subject, text }) =>
      Effect.tryPromise({
        try: () => binding.send({ from: { email: from, name: "Naive" }, to: Redacted.value(to), subject, text }),
        catch: () => new MailNotSent({ message: "the mail service did not take the letter" }),
      }).pipe(Effect.asVoid),
  });

/** A mailbox in memory, for a test that reads its mail. */
export const Mailbox = (letters: Letter[]): Layer.Layer<Mail> => Layer.succeed(Mail, { send: (letter) => Effect.sync(() => void letters.push(letter)) });

/** The letter that carries a sign-in code. It says who may be told the code: nobody. */
export const codeLetter = (to: Redacted.Redacted<string>, code: string, minutes: number): Letter => ({
  to,
  subject: "Your Naive code",
  text: [
    `Your Naive code is ${code}`,
    "",
    `Type it in the command line where you just asked for it. It works once, for ${minutes} minutes.`,
    "",
    "Nobody from Naive will ask you for this code. If you did not ask for it, somebody typed your address: do nothing, and nothing happens.",
  ].join("\n"),
});
