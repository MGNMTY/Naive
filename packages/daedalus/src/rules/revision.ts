// Which commit a log of rule runs was made on (SARIF 2.1.0, 3.14.13 and 3.23, EE-804), so that two logs can be compared.
import { Effect } from "effect";
import type { VersionControlDetails } from "sarif";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runProcess } from "../../../effect-base/src/process.ts";

/**
 * A remote's address as an absolute address anybody can read: no name, password or key that stood in it, and git's short
 * form written out. Null for a folder on this machine, which says nothing elsewhere, and for an address where it is not
 * certain which part signs in.
 */
export const publicAddress = (remote: string): string | null => {
  const text = remote.trim(), short = /^(?:[^@/:\s]+@)?([^@/:\s]+):(?!\/\/)([^@\s]+)$/.exec(text);
  if (short !== null && !/^[A-Za-z]$/.test(short[1]!)) return `ssh://${short[1]}/${short[2]!.replace(/^\//, "")}`;
  const long = /^(https?|ssh|git):\/\/(?:[^/\s?#]*@)?([^@/:\s?#]+(?::\d+)?(?:\/[^@\s?#]*)?)(?:[?#][^@\s]*)?$/.exec(text);
  return long === null ? null : `${long[1]}://${long[2]}`;
};

/**
 * The commit that stands at `root`, or null where no commit says what was scanned: outside git, with a file that is
 * changed or not committed, or without a remote that has an address.
 */
export const revisionAt = Effect.fn("daedalus.rules.revision")(function* (root: string) {
  const git = (...args: readonly string[]) => runProcess({ feature: "sarif-revision", command: "git", args, cwd: root }).pipe(Effect.mapError((e) => new CannotRun({ message: e.message })));
  const head = yield* git("rev-parse", "HEAD"), changed = yield* git("status", "--porcelain"), remote = yield* git("config", "--get", "remote.origin.url");
  if (head.status !== 0 || changed.status !== 0 || changed.stdout.trim() !== "" || remote.status !== 0) return null;
  const repositoryUri = publicAddress(remote.stdout);
  return repositoryUri === null ? null : { repositoryUri, revisionId: head.stdout.trim() } satisfies VersionControlDetails;
});
