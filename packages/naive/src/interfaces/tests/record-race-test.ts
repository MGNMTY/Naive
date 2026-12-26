#!/usr/bin/env node
// Two people moving one record at once, and a process that dies halfway, for every record type whose schema carries a
// transitions block (EE-300, EE-305), through the router's own write on a business made with init-venture. A bug stands
// for them all, because the router names no record type on this path. The rule checked: a move is made only from the
// state it was judged from, so nothing leaves a final state and no edit is written over. moving-records.ts stops one
// write after it was judged. decision-race-test.ts holds decision records to the same rule.
//
//   node packages/naive/src/interfaces/tests/record-race-test.ts

import { existsSync } from "node:fs";
import { join } from "node:path";
import { BEFORE_ITS_LINE, business, claims, moved, type Rec } from "./moving-records.ts";

const { expect, end } = claims();
const bug = (id: string, status: string, over: object = {}): Rec => ({ id, title: "The page does not load", severity: "P1", status, found_in: "0.1.0", ...over });
const b = business("product/bugs");

try {
  // 1. A final state stays final. One person starts a bug while another drops it.
  await b.write(bug("b1", "open"));
  const starts = await b.stopped(bug("b1", "in-progress"));
  const dropped = await b.write(bug("b1", "wont-fix"));
  const late = await starts.go();
  expect("1. a bug somebody dropped does not come back to life", dropped.ok && b.stored("b1")?.status === "wont-fix", { late, stored: b.stored("b1") });
  expect("1. the write that came late is told the record changed", moved(late), late);
  const again = await b.write(bug("b1", "in-progress"));
  expect("1. asked again, it is told the table has no such row", !again.ok && /does not go from wont-fix to in-progress/.test(again.error ?? ""), again);

  // 2. Two edits that keep the state: the later one was made from words that no longer stand.
  await b.write(bug("b2", "open"));
  const retitles = await b.stopped(bug("b2", "open", { title: "The page is blank" }));
  await b.write(bug("b2", "open", { severity: "P0" }));
  const retitled = await retitles.go();
  expect("2. an edit does not write over another person's edit", b.stored("b2")?.severity === "P0" && moved(retitled), { retitled, stored: b.stored("b2") });
  const retried = await b.write(bug("b2", "open", { severity: "P0", title: "The page is blank" }));
  expect("2. made again from the record as it stands, both edits are kept", retried.ok && b.stored("b2")?.severity === "P0" && b.stored("b2")?.title === "The page is blank", { retried, stored: b.stored("b2") });

  // 3. Two people file one bug at once.
  const files = await b.stopped(bug("b3", "open", { title: "From the first" }));
  const first = await b.write(bug("b3", "open", { title: "From the second" }));
  const second = await files.go();
  expect("3. one of two new records under one id is refused", first.ok && moved(second) && b.stored("b3")?.title === "From the second", { second, stored: b.stored("b3") });

  // 4. Killed holding a lock, before the record is written: nothing changed, and the next write is not kept waiting.
  await b.write(bug("b4", "open"));
  const before = b.lines("b4");
  await (await b.stopped(bug("b4", "in-progress"), ".b4.json.lock")).kill();
  expect("4. a write killed before the record changed nothing", b.stored("b4")?.status === "open" && b.lines("b4") === before, b.stored("b4"));
  const t = Date.now();
  const next = await b.write(bug("b4", "in-progress"));
  expect("4. the next write goes through", next.ok && b.stored("b4")?.status === "in-progress" && Date.now() - t < 14000, { next, ms: Date.now() - t });

  // 5. Killed between the record and its provenance line: the record holds a move the table has, and no line claims more.
  await b.write(bug("b5", "open"));
  const had = b.lines("b5");
  await (await b.stopped(bug("b5", "in-progress"), BEFORE_ITS_LINE)).kill();
  expect("5. the record moved and its line is missing, never the other way round", b.stored("b5")?.status === "in-progress" && b.lines("b5") === had, { stored: b.stored("b5"), lines: b.lines("b5"), had });
  const onward = await b.write(bug("b5", "fixed"));
  expect("5. the next move goes on from where the record stands", onward.ok && b.stored("b5")?.status === "fixed" && b.lines("b5") === had + 1, { onward, lines: b.lines("b5") });

  // 6. Killed holding every lock the write takes, with the new text not yet in place: the next write takes them over.
  await b.write(bug("b6", "open"));
  await (await b.stopped(bug("b6", "in-progress"), "b6.json.tmp")).kill();
  const held = existsSync(join(b.dir, "product/bugs/.b6.json.lock"));
  expect("6. the killed write left its lock behind and changed nothing", held && b.stored("b6")?.status === "open", { held, stored: b.stored("b6") });
  const after = Date.now();
  const taken = await b.write(bug("b6", "in-progress"));
  expect("6. the next write takes the dead write's locks over at once", taken.ok && b.stored("b6")?.status === "in-progress" && Date.now() - after < 2000, { taken, ms: Date.now() - after });
} finally {
  b.end();
}
end();
