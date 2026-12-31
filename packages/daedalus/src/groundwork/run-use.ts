// Plays a use as the person would, for real, and writes the recording beside it.
//
//   node packages/daedalus/src/groundwork/run-use.ts <file.use.ts> [--write]
//
// It types commands, answers at a real terminal, opens pages in a browser, reads rows from Postgres and kills a command
// halfway. Exit 0: every step showed what it should. 1: a step did not, which is what a use does before the thing is
// built. 2: the use could not be played at all. --write keeps <name>.recording.json and <name>.recording.md beside the
// use, with a picture of each page; without it nothing is written.
//
// A browser step needs playwright-core and Chromium, a row needs psql, and an answer needs the `script` command of Linux.
// What it does not prove: that the steps are the ones a real person would take. A person reads the recording for that.
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Clock, Console, Deferred, Effect, Fiber, Queue, Ref, Schema, Stream } from "effect";
import { ChildProcess, ChildProcessSpawner } from "effect/process";
import type { BrowserContext, Page } from "playwright-core";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files } from "../../../effect-base/src/fs.ts";
import { NodeSpawner, Process } from "../../../effect-base/src/process.ts";
import { runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { freshPostgres } from "./fresh-postgres.ts";
import { asPage, filled, missingFrom, plain, steady, type Played, type Recording, Step, type Use, type World } from "./use.ts";

const LONGEST = "2 minutes";
/** Where this repository is on this machine, which a recording does not hold. */
const HERE = fileURLToPath(new URL("../../../../", import.meta.url));
type Did = { readonly did: string; readonly exit: number | null; readonly saw: string; readonly picture?: Uint8Array; readonly failed?: string };

const quoted = (s: string): string => (/^[\w@%+=:,./<>-]+$/.test(s) ? s : `'${s.replaceAll("'", `'\\''`)}'`);
const shown = (command: readonly string[]): string => command.map(quoted).join(" ");
const cannot = (what: string) => (cause: unknown) => new CannotRun({ message: `${what}: ${cause instanceof Error ? cause.message : String(cause)}`, cause });

/** Runs a command and hands over each piece as it is printed. `typed` holds what goes to its input. */
const running = Effect.fnUntraced(function* (world: World, command: readonly string[], heard: (_all: string) => Effect.Effect<void>, typed: Queue.Dequeue<Uint8Array> | null) {
  const spawner = yield* ChildProcessSpawner.ChildProcessSpawner;
  // `script` gives the program a real terminal, which is where a person types.
  const [program, args] = typed ? ["script", ["-qefc", shown(command), "/dev/null"]] as const : [command[0]!, command.slice(1)] as const;
  const child = yield* spawner.spawn(ChildProcess.make(program, args, { cwd: world.folder, env: { ...world.env }, extendEnv: true, stdin: typed ? Stream.fromQueue(typed) : "ignore" })).pipe(Effect.mapError(cannot(shown(command))));
  const all = yield* Ref.make("");
  const reading = yield* child.all.pipe(Stream.decodeText(), Stream.runForEach((piece) => Ref.updateAndGet(all, (s) => s + piece).pipe(Effect.flatMap(heard))), Effect.ignore, Effect.forkChild);
  const ended = Effect.gen(function* () {
    const exit = yield* Effect.orElseSucceed(child.exitCode, (): number | null => null);
    yield* Fiber.join(reading);
    return { exit: exit === null ? null : Number(exit), saw: yield* Ref.get(all) };
  });
  return { child, ended, all };
});

const typing = Effect.fnUntraced(function* (world: World, step: Extract<Step, { _tag: "Type" }>) {
  const answers = step.answers ?? [], input = answers.length ? yield* Queue.unbounded<Uint8Array>() : null, next = yield* Ref.make({ answer: 0, from: 0 });
  const heard = Effect.fnUntraced(function* (all: string): Effect.fn.Return<void> {
    const { answer, from } = yield* Ref.get(next), a = answers[answer];
    if (!a || !input || !all.slice(from).includes(a.when)) return;
    yield* Ref.set(next, { answer: answer + 1, from: all.length });
    yield* Queue.offer(input, new TextEncoder().encode(`${a.type}\n`));
  });
  const { ended, all } = yield* running(world, step.command, heard, input);
  const end = yield* Effect.timeoutOption(ended, LONGEST);
  const unasked = answers.slice((yield* Ref.get(next)).answer).map((a) => `"${a.when}"`);
  const did = shown(step.command), late = end._tag === "None" ? `an end within ${LONGEST}` : unasked.length ? `the question ${unasked.join(", ")}` : null;
  const out = end._tag === "None" ? { exit: null, saw: yield* Ref.get(all) } : end.value;
  return { did, ...out, ...(late ? { failed: late } : {}) } satisfies Did;
}, Effect.scoped);

const rows = Effect.fnUntraced(function* (world: World, sql: string) {
  const p = yield* Process;
  return yield* p.run({ feature: "use", command: "psql", args: ["-X", "--csv", "-v", "ON_ERROR_STOP=1", "-d", world.database ?? "", "-c", sql] });
});

const killing = Effect.fnUntraced(function* (world: World, step: Extract<Step, { _tag: "Kill" }>) {
  const { halfway } = step, there = yield* Deferred.make<void>();
  const { child, ended } = yield* running(world, step.command, (all) => ("prints" in halfway && all.includes(halfway.prints) ? Effect.asVoid(Deferred.succeed(there, undefined)) : Effect.void), null);
  // Asks the database again and again until the row is there, because a program says nothing when it has saved.
  const row = "row" in halfway ? rows(world, halfway.row).pipe(Effect.map((r) => r.status === 0 && r.stdout.trim().split("\n").length > 1), Effect.delay("20 millis"), Effect.repeat({ until: (is) => is }), Effect.asVoid) : Deferred.await(there);
  const how = yield* Effect.raceFirst(Effect.as(row, "halfway" as const), Effect.as(ended, "over" as const)).pipe(Effect.timeoutOption(LONGEST));
  const reached = how._tag === "Some" && how.value === "halfway" && (yield* Effect.orElseSucceed(child.isRunning, () => false));
  yield* Effect.ignore(child.kill({ killSignal: "SIGKILL" }));
  const end = yield* ended;
  return { did: `${shown(step.command)}   # killed ${"row" in halfway ? `once a row was there for: ${halfway.row}` : `once it printed "${halfway.prints}"`}`, exit: reached ? null : end.exit, saw: end.saw, ...(reached ? {} : { failed: "a halfway: it ended, or never got there, before it could be killed" }) } satisfies Did;
}, Effect.scoped);

/** One browser for the whole use, so a sign-in stays. Its passkey stands in for a finger. */
const browser = Effect.fnUntraced(function* () {
  const { chromium } = yield* Effect.tryPromise({ try: () => import("playwright-core"), catch: cannot("a browser step needs playwright-core") });
  const here = "/opt/pw-browsers/chromium";
  const installed = yield* (yield* Files).exists(here);
  const open = yield* Effect.acquireRelease(
    Effect.tryPromise({ try: () => chromium.launch(installed ? { executablePath: here } : { channel: "chrome" }), catch: cannot("no browser") }),
    (b) => Effect.promise(() => b.close()));
  const context: BrowserContext = yield* Effect.tryPromise({ try: () => open.newContext({ deviceScaleFactor: 2, viewport: { width: 1280, height: 860 } }), catch: cannot("the browser") });
  const page: Page = yield* Effect.tryPromise({ try: () => context.newPage(), catch: cannot("the browser") });
  yield* Effect.tryPromise({
    try: () => context.newCDPSession(page).then((cdp) => cdp.send("WebAuthn.enable").then(() => cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true } }))),
    catch: cannot("the browser's passkey"),
  });
  return page;
});

const opening = Effect.fnUntraced(function* (world: World, step: Extract<Step, { _tag: "Open" }>, page: Page) {
  if (!world.page && !/^https?:/.test(step.path)) return { did: `open ${step.path}`, exit: null, saw: "", failed: "a page: nothing serves one" } satisfies Did;
  const url = /^https?:/.test(step.path) ? step.path : `${world.page}${step.path}`, within = { timeout: 5_000 };
  const doing = (step.does ?? []).map((d) => (d._tag === "Click" ? `click "${d.button}"` : `fill "${d.label}" with "${d.text}"`));
  const did = [`open ${url}`, ...doing].join(", then ");
  const went = yield* Effect.result(Effect.gen(function* () {
    const got = yield* Effect.tryPromise({ try: () => page.goto(url, within), catch: cannot(`open ${url}`) });
    for (const d of step.does ?? []) yield* Effect.tryPromise({ try: () => (d._tag === "Click" ? page.getByRole("button", { name: d.button }).click(within) : page.getByLabel(d.label).fill(d.text, within)), catch: () => new CannotRun({ message: d._tag === "Click" ? `a button "${d.button}"` : `a field "${d.label}"` }) });
    for (const w of step.sees.words ?? []) yield* Effect.ignore(Effect.tryPromise(() => page.getByText(w).first().waitFor({ timeout: 5_000 })));
    return got?.status() ?? null;
  }));
  const saw = yield* Effect.orElseSucceed(Effect.tryPromise(() => page.locator("body").innerText()), () => "");
  const picture = yield* Effect.tryPromise({ try: () => page.screenshot({ fullPage: true }), catch: cannot("a picture") });
  return { did, exit: null, saw, picture, ...(went._tag === "Failure" ? { failed: went.failure.message } : {}) } satisfies Did;
});

const reading = Effect.fnUntraced(function* (world: World, sql: string) {
  const r = yield* rows(world, sql);
  return { did: `psql <database> -c ${quoted(sql)}`, exit: r.status, saw: r.status === 0 ? r.stdout : r.stderr } satisfies Did;
});

export interface Take { readonly recording: Recording; readonly pictures: ReadonlyMap<string, Uint8Array> }

/** Plays every step, in order, in one world. A step that goes wrong does not stop the ones after it, because a person carries on. */
export const play = Effect.fn("playUse")(function* (use: Use, name: string, from: { readonly commit: string; readonly changed: boolean }) {
  const fs = yield* Files, folder = yield* Effect.acquireRelease(fs.makeTempDirectory("use-"), (dir) => Effect.ignore(fs.remove(dir)));
  const database = use.steps.some((s) => s._tag === "Row" || (s._tag === "Kill" && "row" in s.halfway)) ? yield* freshPostgres() : undefined;
  const world = yield* use.world({ folder, ...(database ? { database } : {}) }), kept = new Map(Object.entries({ folder: world.folder, database: world.database ?? "" })), pictures = new Map<string, Uint8Array>(), steps: Played[] = [], shownAs = (text: string): string => steady(text, world).replaceAll(HERE, "");
  const page = use.steps.some((s) => s._tag === "Open" && (world.page || /^https?:/.test(s.path))) ? yield* browser() : null;
  for (const [i, s] of use.steps.entries()) {
    const fill = (t: string): string => filled(t, kept);
    const step: Step = s._tag === "Type" || s._tag === "Kill" ? { ...s, command: s.command.map(fill) } : s._tag === "Open" ? { ...s, path: fill(s.path) } : { ...s, sql: fill(s.sql) };
    const did: Did = step._tag === "Type" ? yield* typing(world, step) : step._tag === "Kill" ? yield* killing(world, step) : step._tag === "Row" ? yield* reading(world, step.sql) : yield* opening(world, step, page!);
    const saw = plain(did.saw), found = s.keep ? new RegExp(s.keep.from).exec(saw)?.[1] : undefined;
    if (s.keep && found) kept.set(s.keep.name, found);
    const picture = did.picture ? `${name}.${i + 1}.png` : undefined;
    if (picture) pictures.set(picture, did.picture!);
    steps.push({
      step: s._tag, says: s.says, at: s.at, did: shownAs(did.did), exit: did.exit, saw: shownAs(did.saw), ...(picture ? { picture } : {}),
      missing: [...(did.failed ? [did.failed] : []), ...missingFrom(s.sees, did.exit, saw), ...(s.keep && !found ? [`${s.keep.name}, which a later step needs`] : [])],
    });
  }
  const at = new Date(yield* Clock.currentTimeMillis).toISOString();
  return { recording: { use: use.id, who: use.who, wants: use.wants, ...from, at, steps }, pictures } satisfies Take;
}, Effect.scoped, Effect.provide(NodeSpawner));

const readSteps = Schema.decodeUnknownEffect(Schema.NonEmptyArray(Step), { errors: "all", onExcessProperty: "error" });
const isUse = (u: unknown): u is Use => typeof u === "object" && u !== null && "world" in u && typeof u.world === "function" && "steps" in u && Array.isArray(u.steps) && "id" in u;

/** Loads the use a file exports, and the commit the repository is at. */
export const loadUse = Effect.fn("loadUse")(function* (file: string) {
  const loaded: unknown = yield* Effect.tryPromise({ try: () => import(pathToFileURL(resolve(file)).href) as Promise<unknown>, catch: cannot(file) });
  const use = typeof loaded === "object" && loaded !== null && "use" in loaded ? loaded.use : undefined;
  if (!isUse(use)) return yield* new CannotRun({ message: `${file} exports no \`use\` with a world and steps` });
  // A misspelled field would check nothing, and a use in the product can't import the type that would catch it (EE-420).
  yield* readSteps(use.steps).pipe(Effect.mapError(cannot(`${file} has steps that cannot be played`)));
  return use;
});

const commitOf = Effect.fnUntraced(function* (dir: string) {
  const p = yield* Process, git = (args: readonly string[]) => p.run({ feature: "use", command: "git", args: ["-C", dir, ...args] });
  return { commit: (yield* git(["rev-parse", "HEAD"])).stdout.trim(), changed: (yield* git(["status", "--porcelain", "--untracked-files=no"])).stdout.trim() !== "" };
});

export const nameOf = (file: string): string => basename(file).replace(/\.use\.ts$/, "");

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const args = process.argv.slice(2), file = args.find((a) => !a.startsWith("--"));
    if (!file || args.some((a) => a.startsWith("--") && a !== "--write")) return yield* new CannotRun({ message: "usage: node packages/daedalus/src/groundwork/run-use.ts <file.use.ts> [--write]" });
    const fs = yield* Files, use = yield* loadUse(file), name = nameOf(file), dir = dirname(resolve(file));
    const { recording, pictures } = yield* play(use, name, yield* commitOf(dir));
    yield* Console.log(asPage(recording));
    if (args.includes("--write")) {
      yield* fs.writeText(join(dir, `${name}.recording.json`), `${JSON.stringify(recording, null, 2)}\n`);
      yield* fs.writeText(join(dir, `${name}.recording.md`), asPage(recording));
      for (const [at, bytes] of pictures) yield* fs.writeText(join(dir, at), Buffer.from(bytes));
    }
    if (recording.steps.some((s) => s.missing.length > 0)) process.exitCode = 1;
  }));
}
