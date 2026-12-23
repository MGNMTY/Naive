// Acceptance test for view-sections-retired: check-view-sections.ts fails on any missing section, and no list excuses one.
// It runs the check on the repository through a file system that hands back one edited view, so the tree is not touched.
//
//   node packages/daedalus/src/checks/view-sections-retired-test.ts

import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { nodeFs, VentureFs, type VentureFsShape } from "../../../kernel/src/ports/fs.ts";
import { runMain } from "../../../kernel/src/ports/run.ts";
import { readViews, root, type View } from "./check-design-docs-baseline.ts";
import { checkViewSections, readDaedalusViews } from "./check-view-sections.ts";

const HERE = "packages/daedalus/src/checks";

/** The repository's file system, with some files' texts replaced and every path read or listed kept in `touched`. */
const overlay = (texts: Readonly<Record<string, string>> = {}) => {
  const touched: string[] = [];
  const at = new Map(Object.entries(texts).map(([file, text]) => [join(root, file), text]));
  const note = (path: string): string => { touched.push(path.slice(root.length)); return path; };
  const fs: VentureFsShape = {
    ...nodeFs,
    readText: (path) => { const text = at.get(note(path)); return text === undefined ? nodeFs.readText(path) : Effect.succeed(text); },
    list: (dir) => {
      const added = [...at.keys()].filter((p) => p.startsWith(`${dir}/`)).map((p) => p.slice(dir.length + 1)).filter((n) => !n.includes("/"));
      return nodeFs.list(note(dir)).pipe(Effect.map((names) => [...new Set([...names, ...added])].sort()));
    },
    listEntries: (dir) => nodeFs.listEntries(note(dir)),
  };
  return { fs, touched };
};

const check = async (fs: VentureFsShape) => {
  const r = await runMain(checkViewSections().pipe(Effect.provideService(VentureFs, fs)));
  assert.ok(r, "the check could not run");
  return r;
};

/** The view's text with its Standards section cut out, up to the next level 2 heading. */
const withoutStandards = (view: View): string => {
  const cut = view.text.replace(/^## (?:\d+\. )?Standards\b[^\n]*\n(?:(?!## )[^\n]*\n)*/m, "");
  assert.notEqual(cut, view.text, `${view.file} has no Standards section to cut`);
  return cut;
};

/** One of Naive's views and one of the Daedalus partition's, as they stand on this tree. */
const twoViews = async (): Promise<View[]> => {
  const [naive, daedalus] = [await runMain(readViews()), await runMain(readDaedalusViews())];
  assert.ok(naive?.[0] && daedalus?.[0]);
  return [naive[0], daedalus[0]];
};

test("the repository's views pass: none lacks a section", async () => {
  const r = await check(overlay().fs);
  assert.ok(r.views > 40);
  assert.deepEqual(r.misses, []);
  assert.deepEqual(r.errors, []);
});

test("a view with one section removed fails the check, which names the view and the section", async () => {
  for (const view of await twoViews()) {
    const r = await check(overlay({ [view.file]: withoutStandards(view) }).fs);
    assert.equal(r.errors.length, 1, r.errors.join("\n"));
    assert.ok(r.errors[0]!.startsWith(`${view.id} standards: `), r.errors[0]);
    assert.ok(r.errors[0]!.includes(view.file), r.errors[0]);
  }
});

test("a list that names the miss excuses nothing: both old lists are ignored", async () => {
  const [naive, daedalus] = await twoViews();
  assert.ok(naive && daedalus);
  const r = await check(overlay({
    [naive.file]: withoutStandards(naive),
    [daedalus.file]: withoutStandards(daedalus),
    [`${HERE}/view-sections/${naive.id}.json`]: JSON.stringify({ view: naive.id, missing: ["standards"] }),
    [`${HERE}/view-sections-daedalus.json`]: JSON.stringify({ missing: { [daedalus.id]: ["standards"] } }),
  }).fs);
  assert.equal(r.errors.length, 2, r.errors.join("\n"));
});

test("the check reads the views and nothing else, so no list file is read", async () => {
  const { fs, touched } = overlay();
  await check(fs);
  assert.ok(touched.length > 40);
  assert.deepEqual(touched.filter((p) => !p.startsWith("docs/master")), []);
});
