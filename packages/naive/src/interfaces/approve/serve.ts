#!/usr/bin/env node
// Serves the approval page (./server.ts).
//
//   NAIVE_APPROVE_URL=<the page's address> NAIVE_APPROVER_URL=<postgres url of naive_approver> NAIVE_SIGN_IN_SECRET=<32 or more characters> \
//     node packages/naive/src/interfaces/approve/serve.ts [--port 4340]
//
// NAIVE_APPROVER_URL is the one key that can approve beside a passkey. Give it to this server alone, never to an AI's connection.
import { Config, Effect, Layer } from "effect";
import { CannotRun } from "../../core/effect/errors.ts";
import { ServerLive } from "./server.ts";

if (import.meta.url === `file://${process.argv[1]}`) {
  const { runCliEffect } = await import("../../../../kernel/src/ports/run.ts");
  const at = process.argv.indexOf("--port"), port = at > 0 ? Number(process.argv[at + 1]) : 4340;
  await runCliEffect(Layer.empty as Layer.Layer<never>, Config.all({ origin: Config.String("NAIVE_APPROVE_URL"), approver: Config.Redacted("NAIVE_APPROVER_URL"), secret: Config.Redacted("NAIVE_SIGN_IN_SECRET") }).pipe(
    Effect.flatMap((c) => Layer.launch(ServerLive({ ...c, port }))), Effect.mapError((e) => (e instanceof CannotRun ? e : new CannotRun({ message: String(e.message), cause: e })))));
}
