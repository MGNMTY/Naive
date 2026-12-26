// Tests what the model port says of a call that did not go well, and what each call leaves in the traces (EE-544). No model is called: the
// HTTP client is a stand-in that answers as an OpenAI-compatible endpoint does.
//
//   node packages/naive/src/core/effect/model-answers-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Exit, Fiber, Layer, Tracer } from "effect";
import * as TestClock from "effect/testing/TestClock";
import { NaiveConfigOf } from "./config.ts";
import type { CannotRun } from "./errors.ts";
import { askModel, DEFAULT_KEY_ENV, type HttpPost, lackIn, ModelOpenAi } from "./model.ts";
import { reasonOf } from "../../engine/program/search.ts";

const dir = "/ventures/relay", KEY = "sk-secret-0001", LETTER = "TEST a letter nobody else may read";
const config = NaiveConfigOf({ [dir]: { model: { base_url: "http://localhost:11434/v1", model: "llama3.1" } } as never });
const whole = (o: object = {}, finish = "stop") => JSON.stringify({ model: "llama3.1:8b", choices: [{ finish_reason: finish, message: { content: "yes", ...o } }], usage: { prompt_tokens: 120, completion_tokens: 8 } });
const answers = (status: number, text: string): HttpPost => () => Promise.resolve({ status, text });
/** One call, with every span it left. */
const call = async (post: HttpPost) => {
  const spans: Tracer.NativeSpan[] = [];
  const kept = Layer.succeed(Tracer.Tracer, Tracer.make({ span: (o) => { const s = new Tracer.NativeSpan(o); spans.push(s); return s; } }));
  const model = Layer.provide(ModelOpenAi(post, { [DEFAULT_KEY_ENV]: KEY }), config);
  const exit = await Effect.runPromiseExit(Effect.result(askModel({ dir, messages: [{ role: "user", content: LETTER }] })).pipe(Effect.provide(Layer.merge(model, kept))));
  assert.ok(Exit.isSuccess(exit), "the call neither answered nor failed in a way with a name");
  const r = exit.value, chat = spans.filter((s) => s.attributes.get("gen_ai.operation.name") === "chat");
  return { reply: r._tag === "Success" ? r.success : null, failed: r._tag === "Failure" ? r.failure as CannotRun : null, chat };
};

test("a model that is asked too often is not answering: there is nothing for the founder to put right", async () => {
  const { failed } = await call(answers(429, JSON.stringify({ error: { message: "Rate limit reached" } })));
  assert.equal(failed && lackIn(failed)?.reason, "not-answering");
  assert.match(lackIn(failed!)!.says, /429.*Rate limit reached/);
});

test("a search that is asked too often is not answering either", () => {
  assert.equal(reasonOf(429), "not-answering");
  assert.equal(reasonOf(403), "refused");
});

test("an answer that was cut off is not taken for a whole one", async () => {
  const { reply, failed } = await call(answers(200, whole({ content: "{\"competitors\": [\"Acme\"" }, "length")));
  assert.equal(reply, null);
  assert.match(failed!.message, /cut off/);
  assert.equal(lackIn(failed!), null, "the model can be used, so nobody is asked to put it right");
});

test("a tool call that was cut off is not taken either, and a whole answer of each kind is", async () => {
  const tool = { content: null, tool_calls: [{ id: "c1", type: "function", function: { name: "write", arguments: "{\"id\":\"ac" } }] };
  assert.equal((await call(answers(200, whole(tool, "length")))).reply, null);
  for (const finish of ["stop", "tool_calls"]) assert.equal((await call(answers(200, whole({}, finish)))).reply?.text, "yes");
  assert.equal((await call(answers(200, JSON.stringify({ choices: [{ message: { content: "yes" } }] })))).reply?.text, "yes", "an endpoint that does not say why it stopped is read as before");
});

test("each call is one span with the model that answered and the tokens, in OpenTelemetry's words", async () => {
  const { chat } = await call(answers(200, whole()));
  assert.equal(chat.length, 1);
  const at = Object.fromEntries(chat[0]!.attributes);
  assert.deepEqual([at["gen_ai.request.model"], at["gen_ai.response.model"], at["gen_ai.usage.input_tokens"], at["gen_ai.usage.output_tokens"]], ["llama3.1", "llama3.1:8b", 120, 8]);
});

test("the span of a call that failed says why by name, and no span holds the key or the words", async () => {
  const turned = await call(answers(429, "{}")), gone = await call(() => Promise.reject(new Error(`connect refused for ${KEY}`))), good = await call(answers(200, whole()));
  assert.deepEqual([turned, gone].map((c) => c.chat[0]?.attributes.get("error.type")), ["not-answering", "not-answering"]);
  assert.equal(turned.chat[0]!.attributes.get("http.response.status_code"), 429);
  assert.equal(good.chat[0]!.attributes.get("error.type"), undefined);
  for (const c of [turned, gone, good]) { const said = JSON.stringify([...c.chat[0]!.attributes]); assert.ok(!said.includes(KEY) && !said.includes(LETTER), said); }
});

test("a call that is given up is ended, and does not go on in the dark", async () => {
  let ended = false;
  const silent: HttpPost = (r) => new Promise((_, no) => { r.signal?.addEventListener("abort", () => { ended = true; no(new Error("aborted")); }); });
  const model = Layer.provide(ModelOpenAi(silent, {}), config);
  const failed = await Effect.runPromise(Effect.gen(function* () {
    const f = yield* Effect.forkChild(Effect.flip(askModel({ dir, messages: [] })));
    yield* TestClock.adjust("11 minutes");
    return yield* Fiber.join(f);
  }).pipe(Effect.provide(Layer.merge(model, TestClock.layer()))));
  assert.equal(lackIn(failed as CannotRun)?.reason, "not-answering");
  assert.ok(ended, "the request was left open");
});
