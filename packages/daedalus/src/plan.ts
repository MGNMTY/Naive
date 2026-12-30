// plan and scaffold (EE-354, C2.8 section 10.1, D14). The plan is the difference between the desired and the actual
// state: every module not built, failing ones first. Scaffold makes a declared module's folder: its README.md from the
// readme template and its module.json, in its zone's folder. Running it twice changes nothing; a path outside the
// zone's folder is refused, since it would be misplaced.
//
//   node packages/daedalus/src/plan.ts [--root <dir>] [--json]

import { join } from "node:path";
import { Effect } from "effect";
import { MANIFEST, ZONE_ROOT, type ModuleManifest } from "./manifest.ts";
import { checkPlacement, decodeManifest, type Placement } from "./placement.ts";
import { Refused, type IoError } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { runMain } from "../../effect-base/src/run.ts";
import { startedAs } from "../../effect-base/src/started.ts";

/** One line of the plan. */
export interface Step {
  readonly path: string;
  readonly state: Placement["state"];
  /** What to do, in one sentence. */
  readonly todo: string;
}

/** Every module not built, orphans and misplaced modules first, then by path. Pure. */
export function plan(placements: readonly Placement[]): Step[] {
  const rank = (p: Placement): number => ORDER.indexOf(p.state);
  return placements
    .filter((p) => p.state !== "built")
    .sort((x, y) => rank(x) - rank(y) || x.path.localeCompare(y.path))
    .map((p) => ({ path: p.path, state: p.state, todo: TODO[p.state] }));
}

const ORDER: readonly Placement["state"][] = ["orphan", "misplaced", "declared", "scaffolded", "absent", "built"];
const TODO: Readonly<Record<Placement["state"], string>> = {
  orphan: "declare it in a view and give it a module.json, or delete it",
  misplaced: "move it into its zone's folder",
  declared: "scaffold its folder",
  scaffolded: "build its code",
  absent: "nothing: no view declares it and it has no folder",
  built: "nothing",
};

/** The README a scaffolded module starts from: packages/daedalus/readme-template.md, its sections left for the builder. */
const readme = (path: string, m: ModuleManifest): string => [
  `# ${path.split("/").at(-1)}`, "",
  "Up: [the folder above](../README.md)", "",
  "## What this is", "", `Realizes ${m.realizes.join(", ")} in the ${m.zone} zone. Not built.`, "",
  "## Where things are", "", "| Path | Holds |", "|---|---|", `| [\`${MANIFEST}\`](./${MANIFEST}) | The views this module realizes and its zone |`, "",
  "## Run and test", "", "Not built.", "",
  "## How it connects", "", "Not built.", "",
].join("\n");

/** What scaffold wrote: the files it made, empty when the module was there already. */
export interface Scaffolded { readonly wrote: readonly string[] }

/** Make the module at `path` (repository-relative) under `root`. */
export const scaffold = Effect.fn("daedalus.scaffold")(function* (root: string, path: string, manifest: ModuleManifest): Effect.fn.Return<Scaffolded, IoError | Refused, "kernel/Files"> {
  const zoneRoot = ZONE_ROOT[manifest.zone];
  if (path !== zoneRoot && !path.startsWith(`${zoneRoot}/`)) {
    return yield* new Refused({ rule: "misplaced", message: `${path} is outside the ${manifest.zone} zone's folder, ${zoneRoot}/`, hint: `scaffold it under ${zoneRoot}/` });
  }
  const fs = yield* Files;
  const files: readonly [string, string][] = [
    [`${path}/${MANIFEST}`, `${JSON.stringify(manifest, null, 2)}\n`],
    [`${path}/README.md`, readme(path, manifest)],
  ];
  const wrote: string[] = [];
  for (const [file, text] of files) {
    const at = join(root, file);
    if (yield* fs.exists(at)) {
      if (file.endsWith(MANIFEST)) {
        const there = decodeManifest(yield* fs.readText(at).pipe(Effect.orElseSucceed(() => "")));
        if (there.kind !== "ok" || JSON.stringify(there.value) !== JSON.stringify(manifest)) {
          return yield* new Refused({ rule: "manifest-differs", message: `${file} is there and says something else`, hint: "edit it by hand" });
        }
      }
      continue;
    }
    yield* fs.makeDirectory(join(root, path));
    yield* fs.writeText(at, text);
    wrote.push(file);
  }
  return { wrote };
});

if (import.meta.url === startedAs()) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1]! : process.cwd();
  await runMain(Effect.gen(function* () {
    const steps = plan((yield* checkPlacement(root)).placements);
    if (args.includes("--json")) console.log(JSON.stringify(steps, null, 2));
    else {
      console.log(`plan: ${steps.length} modules not built`);
      for (const s of steps) console.log(`  ${s.state.padEnd(10)} ${s.path}: ${s.todo}`);
    }
  }));
}
