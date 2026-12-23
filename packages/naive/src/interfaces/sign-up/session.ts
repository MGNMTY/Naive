// Where this command line keeps its session with the Naive platform: one file in the config home, beside the signing
// keys, readable by its owner only (0600 in a 0700 folder) and never in a business's folder. It holds the platform's
// address and the session, and nothing about the person: no address, no name.
import { dirname, join } from "node:path";
import { Effect, Option, Redacted, Schema } from "effect";
import { VentureFs } from "../../core/effect/fs.ts";
import { keysHome } from "../../platform/key-store.ts";

/** The file. NAIVE_CONFIG_HOME, then XDG_CONFIG_HOME, then ~/.config, as for the signing keys. */
export const sessionFile = (): string => join(dirname(keysHome()), "platform-session.json");

const Stored = Schema.fromJsonString(Schema.Struct({ platform: Schema.NonEmptyString, session: Schema.RedactedFromValue(Schema.NonEmptyString) }));

/** The session with this platform, when there is one. A session with another platform is not sent to this one. */
export const storedSession = Effect.fn("naive/sign-up.storedSession")(function* (platform: string) {
  const fs = yield* VentureFs;
  const text = yield* fs.readText(sessionFile()).pipe(Effect.option);
  if (Option.isNone(text)) return Option.none<Redacted.Redacted<string>>();
  const stored = yield* Schema.decodeUnknownEffect(Stored)(text.value).pipe(Effect.option);
  return stored.pipe(Option.filter((s) => s.platform === platform), Option.map((s) => s.session));
});

export const storeSession = Effect.fn("naive/sign-up.storeSession")(function* (platform: string, session: Redacted.Redacted<string>) {
  const fs = yield* VentureFs;
  yield* fs.writePrivate(sessionFile(), `${JSON.stringify({ platform, session: Redacted.value(session) })}\n`);
});

export const forgetSession = Effect.fn("naive/sign-up.forgetSession")(function* () {
  const fs = yield* VentureFs;
  if (yield* fs.exists(sessionFile())) yield* fs.remove(sessionFile());
});
