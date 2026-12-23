// Builds the Worker's one file from its source, as it would be deployed. The page's script is built first and put
// inside, so the Worker serves it without a second store.
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { build, type BuildOptions } from "esbuild";
import { CannotRun } from "../../kernel/src/ports/errors.ts";

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

const one = Effect.fnUntraced(function* (options: BuildOptions) {
  const built = yield* Effect.tryPromise({
    try: () => build({ bundle: true, write: false, minify: true, logLevel: "silent", ...options }),
    catch: (cause) => new CannotRun({ message: `the Worker did not build${cause instanceof Error ? `: ${cause.message}` : ""}`, cause }),
  });
  return built.outputFiles![0]!.text;
});

/** The Worker as one module. `entry` is the live entry, or the local one that keeps founders' spaces in memory. */
export const buildWorker = Effect.fn("hosted/build")(function* (entry: "worker" | "local") {
  const page = yield* one({ entryPoints: [at("../src/page/page.ts")], platform: "browser", format: "iife", target: "es2022" });
  return yield* one({
    entryPoints: [entry === "local" ? at("./worker.ts") : at("../src/worker.ts")],
    format: "esm",
    target: "es2022",
    platform: "neutral",
    mainFields: ["module", "main"],
    conditions: ["workerd", "worker", "browser"],
    external: ["node:*", "cloudflare:*"],
    define: { PAGE_SCRIPT: JSON.stringify(page) },
  });
});
