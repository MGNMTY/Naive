// The Worker that is deployed (wrangler.jsonc). Who has an account is the sign-up's to say, which is not merged, so until its
// layer is put here this one lets nobody in.
import { Effect, Layer, Option } from "effect";
import { Accounts } from "./accounts.ts";
import { platform } from "./front.ts";

const NobodyYet = Layer.succeed(Accounts, { who: () => Effect.succeed(Option.none()) });

export { BoxObject } from "./box-object.ts";
export default platform(NobodyYet);
