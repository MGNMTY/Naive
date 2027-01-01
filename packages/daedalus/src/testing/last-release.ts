// What the last released kit says of a change to the kit itself (EE-797, docs/master/daedalus/models/last-release). A
// change to a check is otherwise judged by the check it changed, so a rule that was loosened by mistake passes itself.
// The released kit runs its own rules about a repository on the checkout under test, with the lists that checkout holds.
// Its rules about Daedalus's own code and about Naive's product are not among them (`judged`).
//
// A rule that is changed on purpose can then refuse what the new one passes, and the pin can only move once the change
// is released. So the repository may name such a rule in last-release.json, with the decision that changed it. A line
// holds for the pinned release alone, and one that is no longer needed is refused, so the list empties by itself.
import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { Files, readJson } from "../../../effect-base/src/fs.ts";
import { runProcess } from "../../../effect-base/src/process.ts";
import pkg from "../../package.json" with { type: "json" };
import { dispatchRule, type RuleRunReport } from "../rules/dispatch.ts";
import { RULES } from "../rules/registry.ts";
import type { Rule } from "../rules/schema.ts";

/** The list of the repository under test: the rules whose answer from the pinned release does not count, and why. */
export const LIST = "packages/daedalus/src/testing/last-release.json";
const Accepted = Schema.Struct({ about: Schema.String, release: Schema.String, rules: Schema.Array(Schema.Struct({ rule: Schema.String, decision: Schema.String, why: Schema.String })) });
export type Accepted = typeof Accepted.Type;

/** Rules whose answer rests on more than the checkout, each with the reason. */
export const LEFT_OUT: Readonly<Record<string, string>> = { "daedalus:lost-sentences": "a sentence may go when the pull request's text says why, and the text is not in the checkout" };

/** The rules a release runs on a checkout of the kit: each one about a repository that has a check of its own. Pure. */
export const judged = (rules: readonly Rule[]): Rule[] =>
  rules.filter((r) => r.retired === undefined && (r.subject === "tree" || r.subject === "binding") && r.run._tag === "command" && r.run.argv.length > 0 && LEFT_OUT[r.id] === undefined);

/** What one rule of the release came to: what it said, or why it could not run. */
export interface Said { readonly rule: string; readonly ok: boolean; readonly says: string }

/** The findings: each rule that refuses and is not named, and each line of the list that does not hold. `inForce` says which decisions do. Pure. */
export const verdictOf = (said: readonly Said[], list: Accepted, release: string, inForce: (decision: string) => boolean): string[] => {
  const named = new Set(list.rules.map((r) => r.rule));
  return [
    ...said.filter((s) => !s.ok && !named.has(s.rule)).map((s) => `${s.rule}: the last release (${release}) refuses this change:\n${s.says}`),
    ...(list.rules.length > 0 && list.release !== release ? [`${LIST}: its lines are for release ${list.release} and the pin is ${release}: take them out`] : []),
    ...list.rules.filter((r) => !inForce(r.decision)).map((r) => `${LIST}: ${r.rule} rests on ${r.decision}, which is not a decision in force`),
    ...list.rules.filter((r) => said.find((s) => s.rule === r.rule)?.ok !== false).map((r) => `${LIST}: the last release does not refuse ${r.rule}: take its line out`),
  ];
};

const Decision = Schema.Struct({ status: Schema.String });

/** Runs this kit's rules on the checkout at `root` and gives the findings. The rules run one after another, because some write in the working tree. */
export const lastReleaseSays = Effect.fn("daedalus.testing.lastReleaseSays")(function* (root: string, rules: readonly Rule[] = judged(RULES)) {
  const fs = yield* Files;
  const list = (yield* fs.exists(join(root, LIST))) ? yield* readJson(join(root, LIST)).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Accepted)), Effect.mapError((e) => new CannotRun({ message: `${LIST} cannot be read: ${e.message}` }))) : { about: "", release: pkg.version, rules: [] };
  const commit = Effect.fnUntraced(function* (...args: string[]) {
    const r = yield* runProcess({ feature: "last-release", command: "git", args, cwd: root });
    return r.status === 0 ? r.stdout.trim() : yield* new CannotRun({ message: `git ${args.join(" ")}: ${r.stderr.trim()}` });
  });
  const head = yield* commit("rev-parse", "HEAD"), range = { base: yield* commit("merge-base", "origin/main", "HEAD"), head };
  const said = yield* Effect.forEach(rules, (rule) => dispatchRule(rule.id, { root, range, rules, own: true }).pipe(
    Effect.map((r: RuleRunReport): Said => ({ rule: r.id, ok: r.ok, says: r.output })),
    Effect.catch((e) => Effect.succeed<Said>({ rule: rule.id, ok: false, says: e.message })),
  ));
  const standing = new Set<string>();
  for (const { decision } of list.rules) {
    const path = join(root, `docs/decisions/${decision}.json`);
    if (!(yield* fs.exists(path))) continue;
    const { status } = yield* readJson(path).pipe(Effect.flatMap(Schema.decodeUnknownEffect(Decision)), Effect.catch(() => Effect.succeed({ status: "unread" })));
    if (status === "in-force") standing.add(decision);
  }
  return { ran: said.length, release: pkg.version, findings: verdictOf(said, list, pkg.version, (d) => standing.has(d)) };
});
