// The reading list runs on the runtime: it reaches nothing else, it comes back from its timeline, and it stands still when the runtime is off.
import { test } from "node:test";
import { Effect } from "effect";
import { runsOnTheRuntime } from "../../../src/start/runs-on-the-runtime.ts";

test("the reading list runs on the runtime", () => Effect.runPromise(runsOnTheRuntime({ app: new URL("./app.ts", import.meta.url), day: new URL("./day.ts", import.meta.url) })));
