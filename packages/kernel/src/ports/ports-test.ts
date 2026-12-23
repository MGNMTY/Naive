// Unit tests for packages/kernel (EE-511).
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer, Tracer } from "effect";
import { CannotRun, IoError, isKernelError, NotFound } from "./errors.ts";
import { MemoryFs, readJson, VentureFs, writeJson } from "./fs.ts";
import { fakeProcess, NaiveProcess, ProcessFake, runProcess } from "./process.ts";
import { describe, exitCode, runMain, runPromise } from "./run.ts";
import { asKind, inSession, memoryTracer } from "./tracer.ts";

test("packages/kernel exposes canonical Context.Service keys", () => {
  assert.equal(VentureFs.key, "naive/VentureFs");
  assert.equal(NaiveProcess.key, "naive/NaiveProcess");
});

test("packages/kernel source files never import packages/naive or packages/daedalus", () => {
  const IMPORT_SPEC = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']([^"']+)["']/g;
  const srcDir = fileURLToPath(new URL(".", import.meta.url));
  const files = readdirSync(srcDir).filter((f) => f.endsWith(".ts"));
  assert.ok(files.length >= 6);
  for (const file of files) {
    const text = readFileSync(join(srcDir, file), "utf8");
    for (const m of text.matchAll(IMPORT_SPEC)) {
      const spec = m[1]!;
      assert.ok(!spec.includes("packages/naive") && !spec.includes("/naive/"), `${file} must not import packages/naive: ${spec}`);
      assert.ok(!spec.includes("packages/daedalus") && !spec.includes("/daedalus/"), `${file} must not import packages/daedalus: ${spec}`);
    }
  }
});

test("errors, describe, and exitCode work as expected", () => {
  const cannotRun = new CannotRun({ message: "missing git" });
  const notFound = new NotFound({ what: "manifest", path: "/a/b" });
  const io = new IoError({ path: "/a", op: "read", cause: new Error("EACCES") });
  assert.equal(isKernelError(cannotRun), true);
  assert.equal(isKernelError({ _tag: "DeployFailed" }), false, "deploying is a product's work, so its error is not the kernel's");
  assert.equal(exitCode(cannotRun), 2);
  assert.equal(exitCode(notFound), 1);
  assert.equal(describe(cannotRun), "cannot run: missing git");
  assert.equal(describe(notFound), "manifest not found: /a/b");
  assert.equal(describe(io), "cannot read /a");
});

test("MemoryFs readJson and writeJson round-trip", async () => {
  const result = await Effect.runPromise(
    Effect.provide(
      Effect.gen(function* () {
        yield* writeJson("/tmp/config.json", { ok: true, count: 3 });
        return yield* readJson("/tmp/config.json");
      }),
      MemoryFs(),
    ),
  );
  assert.deepEqual(result, { ok: true, count: 3 });
});

test("ProcessFake records calls and returns scripted result", async () => {
  const fake = fakeProcess((spec) => ({ status: 0, stdout: `ran:${spec.command}`, stderr: "" }));
  const res = await Effect.runPromise(
    Effect.provide(
      runProcess({ feature: "test", command: "git", args: ["status"] }),
      Layer.succeed(NaiveProcess, fake),
    ),
  );
  assert.equal(res.stdout, "ran:git");
  assert.equal(fake.calls.length, 1);
  assert.equal(fake.calls[0]!.command, "git");
});

test("memoryTracer records Effect spans with attributes", async () => {
  const { tracer, spans } = memoryTracer();
  const value = await Effect.runPromise(
    Effect.provide(
      Effect.succeed(42).pipe(
        Effect.withSpan("daedalus.test", { attributes: { ...inSession("s1"), ...asKind("tool") } }),
      ),
      Layer.succeed(Tracer.Tracer, tracer),
    ),
  );
  assert.equal(value, 42);
  assert.equal(spans.length, 1);
  assert.equal(spans[0]!.name, "daedalus.test");
  assert.equal(spans[0]!.status, "ok");
  assert.equal(spans[0]!.attributes["naive.session"], "s1");
  assert.equal(spans[0]!.attributes["naive.kind"], "tool");
});

test("ProcessFake layer helper works with default script", async () => {
  const res = await Effect.runPromise(
    Effect.provide(runProcess({ feature: "noop", command: "true" }), ProcessFake()),
  );
  assert.equal(res.status, 0);
});

test("runPromise and runMain execute Effects on default neutral core services", async () => {
  const fromPromise = await runPromise(Effect.succeed(7));
  assert.equal(fromPromise, 7);
  const fromMain = await runMain(Effect.succeed("ok"));
  assert.equal(fromMain, "ok");
});
