// What this command line keeps of the Naive platform: one file in the config home, beside the signing keys, readable by its
// owner only (0600 in a 0700 folder) and never in a business's folder. It holds the platform's address, the session, the key
// this device made for itself, and what the person's passkey answered about that key. It says nothing about the person: no
// address, no name, no organization.
//
// The key is a file, so whoever copies the file can act as this person until the passkey's approval runs out, 12 hours after
// the touch at most, or until they sign out. Keeping it in the system's own key store is not built.
import { dirname, join } from "node:path";
import { Effect, Option, Redacted, Schema } from "effect";
import { VentureFs } from "../../core/effect/fs.ts";
import { keysHome } from "../../platform/key-store.ts";
import { Approved } from "../hosted/acts.ts";

/** The file. NAIVE_CONFIG_HOME, then XDG_CONFIG_HOME, then ~/.config, as for the signing keys. */
export const sessionFile = (): string => join(dirname(keysHome()), "platform-session.json");

const Secret = Schema.RedactedFromValue(Schema.NonEmptyString);
/** This device, signed in: its session, and the key that signs what the person does. */
export const Device = Schema.Struct({ platform: Schema.NonEmptyString, session: Secret, public_key: Schema.NonEmptyString, private_key: Secret, approved: Approved });
export type Device = typeof Device.Type;
const Stored = Schema.fromJsonString(Device);

/** This device's sign-in to this platform, when there is one. A session with another platform is not sent to this one. */
export const storedDevice = Effect.fn("naive/sign-up.storedDevice")(function* (platform: string) {
  const fs = yield* VentureFs;
  const text = yield* fs.readText(sessionFile()).pipe(Effect.option);
  if (Option.isNone(text)) return Option.none<Device>();
  const stored = yield* Schema.decodeUnknownEffect(Stored)(text.value).pipe(Effect.option);
  return stored.pipe(Option.filter((s) => s.platform === platform));
});

export const storeDevice = Effect.fn("naive/sign-up.storeDevice")(function* ({ session, private_key, ...open }: Device) {
  const fs = yield* VentureFs;
  yield* fs.writePrivate(sessionFile(), `${JSON.stringify({ ...open, session: Redacted.value(session), private_key: Redacted.value(private_key) })}\n`);
});

export const forgetDevice = Effect.fn("naive/sign-up.forgetDevice")(function* () {
  const fs = yield* VentureFs;
  if (yield* fs.exists(sessionFile())) yield* fs.remove(sessionFile());
});
