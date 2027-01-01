// What a scan prints and how it ends: a line per finding, or, started with `--findings`, all of them as one line of data
// (EE-730). Its exit status is its verdict: 0 when nothing was found, 1 when something was.
import { resolve } from "node:path";
import { FINDINGS_FLAG, findingsLine, type Found } from "../../../effect-base/src/findings.ts";
import { repository } from "../where.ts";

export interface Answer { readonly text: string; readonly code: 0 | 1 }

/** The repository a command judges, as a whole path: the one after `--root`, or the one it was started for. */
export const rootIn = (args: readonly string[]): string => {
  const at = args.indexOf("--root");
  return resolve((at < 0 ? undefined : args[at + 1]) ?? repository());
};

/** The answer of one scan. `clean` is what it says when it found nothing. Pure. */
export const answer = (args: readonly string[], found: readonly Found[], clean: string): Answer => {
  const code = found.length > 0 ? 1 : 0;
  if (args.includes(FINDINGS_FLAG)) return { text: findingsLine(found), code };
  if (code === 0) return { text: `pass  ${clean}`, code };
  return { text: found.map((f) => `FAIL  ${f.file === undefined ? "" : `${f.file}${f.line === undefined ? "" : `:${f.line}`}: `}${f.message}`).join("\n"), code };
};
