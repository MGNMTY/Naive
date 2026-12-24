// The engine a host on one machine runs its outside work on: effect's workflow engine over one SQLite file. It remembers
// each step of each run, so a process that died goes on where it stopped. An engine in memory forgets with its process,
// and then nobody knows which steps had begun.

import { dirname } from "node:path";
import { Effect, Layer } from "effect";
import * as ClusterWorkflowEngine from "effect/cluster/ClusterWorkflowEngine";
import * as SingleRunner from "effect/cluster/SingleRunner";
import * as Digest from "effect/crypto/Digest";
import type { WorkflowEngine } from "effect/workflow/WorkflowEngine";
import { Files } from "../ports/fs.ts";
import { NodeSqlite } from "../ports/sqlite.ts";

/** The engine over this file, which it makes when it is not there. The locks are in the file too, so a process that was killed leaves none in memory to wait out. */
export const filesEngine = (file: string): Layer.Layer<WorkflowEngine, never, "kernel/Files"> => Layer.unwrap(Effect.gen(function* () {
  yield* Effect.orDie((yield* Files).makeDirectory(dirname(file)));
  return Layer.orDie(ClusterWorkflowEngine.layer.pipe(
    Layer.provideMerge(SingleRunner.layer({ runnerStorage: "sql" })), Layer.provide(NodeSqlite(file)), Layer.provide(Digest.layerWebCrypto),
  )) as Layer.Layer<WorkflowEngine>;
}));
