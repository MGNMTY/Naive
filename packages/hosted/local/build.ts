// Builds the Worker's one file from its source, as it would be deployed. The page's script is built first and put
// inside, so the Worker serves it without a second store.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { build, type BuildOptions } from "esbuild";
import { CannotRun } from "../../kernel/src/ports/errors.ts";

const at = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

/** The Worker's own settings (wrangler.jsonc), as every way of running it reads them. */
export const SETTINGS_FILE = at("../wrangler.jsonc");
export const SETTINGS: { readonly compatibility_date: string; readonly compatibility_flags: readonly string[]; readonly define: Readonly<Record<string, string>> } =
  JSON.parse(readFileSync(SETTINGS_FILE, "utf8").replace(/^\s*\/\/.*$/gm, ""));

const one = Effect.fnUntraced(function* (options: BuildOptions) {
  const built = yield* Effect.tryPromise({
    try: () => build({ bundle: true, write: false, minify: true, logLevel: "silent", ...options }),
    catch: (cause) => new CannotRun({ message: `the Worker did not build${cause instanceof Error ? `: ${cause.message}` : ""}`, cause }),
  });
  return built.outputFiles![0]!.text;
});

/** The live entry, the one for one machine, or the one tests look inside. */
const ENTRIES = { worker: "../src/worker.ts", local: "./worker.ts", lab: "../tests/lab-worker.ts" } as const;
export type Entry = keyof typeof ENTRIES;

/** The Worker as one module. */
export const buildWorker = Effect.fn("hosted/build")(function* (entry: Entry) {
  const page = yield* one({ entryPoints: [at("../src/page/page.ts")], platform: "browser", format: "iife", target: "es2022" });
  return yield* one({
    entryPoints: [at(ENTRIES[entry])],
    format: "esm",
    target: "es2022",
    platform: "neutral",
    mainFields: ["module", "main"],
    conditions: ["workerd", "worker", "browser"],
    external: ["node:*", "cloudflare:*"],
    define: { ...SETTINGS.define, PAGE_SCRIPT: JSON.stringify(page) },
  });
});
