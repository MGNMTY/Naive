// Puts the page's script and all it imports in one file, before the server starts.
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { build } from "esbuild";
import { CannotRun } from "../../../core/effect/errors.ts";

export const pageScript = Effect.tryPromise({
  try: () => build({ entryPoints: [fileURLToPath(new URL("./page.ts", import.meta.url))], bundle: true, write: false, minify: true, logLevel: "silent", platform: "browser", format: "iife", target: "es2022" }),
  catch: (cause) => new CannotRun({ message: "the approval page did not build", cause }),
}).pipe(Effect.map((built) => built.outputFiles[0]!.text));
