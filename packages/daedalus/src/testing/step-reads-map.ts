// The step reads map's pure part (EE-504): its shape, each step's reads as paths, and the rule that says whether a change
// selects a step. It imports nothing, so the quick check reads it without Effect; step-reads.ts folds, publishes and
// fetches the map.

export const REF = "refs/daedalus/step-reads";
export const FILE = "step-reads.json";

/** A map: each path once, and each step's read files and listed folders as indexes into `paths`. `sha` is main's commit it traced. */
export interface ReadsMap {
  readonly sha: string;
  readonly paths: readonly string[];
  readonly steps: Readonly<Record<string, { readonly files: readonly number[]; readonly dirs: readonly number[] }>>;
}

/** One step's reads, as paths. The root folder is "". */
export interface StepReads { readonly files: ReadonlySet<string>; readonly dirs: ReadonlySet<string> }

export const folderOf = (path: string): string => { const i = path.lastIndexOf("/"); return i < 0 ? "" : path.slice(0, i); };

/** Each step's reads as paths. */
export const readsOf = (map: ReadsMap): Map<string, StepReads> =>
  new Map(Object.entries(map.steps).map(([step, e]) => [step, {
    files: new Set(e.files.map((i) => map.paths[i] ?? "")),
    dirs: new Set(e.dirs.map((i) => map.paths[i] ?? "")),
  }]));

/** Does a change to `path` select a step with these reads? `known(dir)` says whether the map's commit of main has that folder. */
export const selects = (path: string, reads: StepReads, known: (dir: string) => boolean): boolean => {
  if (reads.files.has(path) || reads.dirs.has(folderOf(path))) return true;
  // A new folder: no run listed it, but a listing of the folder above the new one would now find it.
  for (let d = folderOf(path); d !== "" && !known(d); d = folderOf(d)) if (reads.dirs.has(folderOf(d))) return true;
  return false;
};
