// What a new thread loads on this machine, against what the work here needs (item 11). The shape only.
export interface Load { readonly skills: readonly string[]; readonly instructions: readonly string[] }

/** The skills listed and the instruction files included in the words sent to a model. Pure. */
export function loadOf(_words: string): Load {
  throw new Error("not written yet");
}

/** What is loaded and not needed. Pure. */
export function extraOf(_load: Load, _root: string, _home: string): Load {
  throw new Error("not written yet");
}
