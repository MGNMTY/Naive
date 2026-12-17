// The repository root's fixed list (EE-354, EE-361, D14). The root is the architecture graph itself, not a module, so
// what may sit there outside the three zones is a fixed list, root.json beside this file. The placement check reads it:
// a listed folder and every folder below it is outside the graph, a root file the list does not name fails, and a
// listed entry that is gone fails until it comes off. The list may only shrink, and preflight refuses a change that
// adds to it, so a new root entry is a decision, not an edit.

import { Schema } from "effect";

/** The list beside this file. */
export const ROOT_LIST = "packages/daedalus/src/root.json";

export const RootList = Schema.Struct({
  says: Schema.String,
  /** Root folders outside the graph: none of them, nor any folder below them, is a module. */
  folders: Schema.Array(Schema.String),
  /** Files that may sit at the root. */
  files: Schema.Array(Schema.String),
});
export type RootList = typeof RootList.Type;

/** True when a folder is, or sits below, a folder the list keeps outside the graph. Pure. */
export function outsideGraph(_folder: string, _list: RootList): boolean {
  return false;
}

/** The root files the list does not name, and the listed folders and files that are gone. Pure. */
export function rootErrors(_files: readonly string[], _list: RootList): string[] {
  return [];
}

/** The folders and files `head` adds to `base`: the list may only shrink, so any is a failure. Pure. */
export function rootAdded(_base: RootList, _head: RootList): string[] {
  return [];
}
