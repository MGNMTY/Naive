// The lab in Cloudflare's own runtime on this machine: workerd, through miniflare, with a local R2, Workers KV and Durable
// Object storage on disk. The tools are not this repository's: `tools` is a folder where wrangler was installed.
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Lab } from "./lab.ts";
import { SITE } from "./passkey.ts";

const here = fileURLToPath(new URL(".", import.meta.url)), root = join(here, "../../../../../..");
/** The settings of the deployed Worker, so the lab runs under the same ones. */
export const config = (): { compatibility_date: string; compatibility_flags: string[]; define: Record<string, string> } =>
  JSON.parse(readFileSync(join(root, "packages/hosted/wrangler.jsonc"), "utf8").replace(/^\s*\/\/.*$/gm, ""));

/** The runtime over one Worker of this folder, whose class `object` it holds under the binding `binding`. */
const over = async (tools: string, file: string, object: string, binding: string) => {
  const require = createRequire(join(tools, "package.json"));
  const { build } = require("esbuild"), { Miniflare } = await import(pathToFileURL(require.resolve("miniflare")).href);
  const { compatibility_date, compatibility_flags, define } = config();
  const built = await build({
    entryPoints: [join(here, file)], bundle: true, format: "esm", platform: "neutral", mainFields: ["module", "main"], external: ["node:*", "cloudflare:*"],
    conditions: ["workerd", "worker", "browser"], target: "es2022", write: false, define, nodePaths: [join(root, "node_modules")],
  });
  const dir = mkdtempSync(join(tmpdir(), "hosted-workerd-"));
  const start = () => new Miniflare({
    resourcePersistencePath: dir,
    workers: [{ config: {
      name: "hosted", compatibilityDate: compatibility_date, compatibilityFlags: compatibility_flags,
      manifest: { mainModule: "index.mjs", modules: { "index.mjs": { type: "esm", contents: built.outputFiles[0].text } } },
      exports: { [object]: { type: "durable-object", storage: "sqlite" } },
      env: {
        [binding]: { type: "durable-object", worker: "hosted", exportName: object }, KEYS: { type: "kv", id: "keys" },
        LINES_EU: { type: "r2", name: "lines-eu" }, LINES_US: { type: "r2", name: "lines-us" },
        PLATFORM_ORIGIN: { type: "text", value: SITE.origin }, PASSKEY_DOMAIN: { type: "text", value: SITE.passkeyDomain },
        KEYS_MASTER: { type: "text", value: Buffer.alloc(32, 5).toString("base64") },
      },
    } }],
  });
  return { start, remove: () => rmSync(dir, { recursive: true, force: true }) };
};

/** What each case of the kernel's key store said. */
export const kernelCases = async (tools: string): Promise<Readonly<Record<string, string>>> => {
  const { start, remove } = await over(tools, "kernel-worker.ts", "Cases", "CASES"), runtime = start();
  try { return await (await runtime.dispatchFetch("http://localhost/")).json(); } finally { await runtime.dispose(); remove(); }
};

export const workerdLab = async (tools: string): Promise<Lab & { readonly close: () => Promise<void> }> => {
  const { start, remove } = await over(tools, "lab-worker.ts", "Box", "BOXES");
  let runtime = start();
  const ask = async (path: string, init: { readonly method: string; readonly headers?: Readonly<Record<string, string>>; readonly body?: string }) => {
    const answer = await runtime.dispatchFetch(`http://localhost${path}`, init), text = await answer.text();
    try { return { status: answer.status as number, body: JSON.parse(text) }; } catch { return { status: answer.status as number, body: text }; }
  };
  return {
    send: (method, path, headers, body) => ask(path, { method, headers, ...(body === undefined ? {} : { body }) }),
    behind: (object, method, path, headers, body) => ask(`/lab/${object}/behind`, { method: "POST", body: JSON.stringify({ behind: { method, path, headers, ...(body === undefined ? {} : { body }) } }) }),
    control: async (box, what) => { await ask(`/lab/${box}/control`, { method: "POST", body: JSON.stringify(what) }); },
    // Asked again once: workerd closes a connection whose act it refused unread, and the next request may still be sent on it.
    stored: async (box) => { const look = () => ask(`/lab/${box}/stored`, { method: "GET" }); return (await look().catch(look)).body; },
    restart: async () => { await runtime.dispose(); runtime = start(); },
    close: async () => { await runtime.dispose(); remove(); },
  };
};
