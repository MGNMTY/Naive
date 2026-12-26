// What 8.5.4's own activity adds to what a person agreed it writes (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activity from the two.
import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { VersionScope } from "../../../../records/types/version-scope.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_5_4_1 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { fileOf, handedOut, isForward, namesItsBusiness, putForward, takenBack, toStop, toTakeBack, withItsPage } from "../handing-out.ts";
import { at, counts, isLimit, openOr } from "../picking.ts";
import { writing } from "./what-it-writes.ts";

type Line = Readonly<Record<string, unknown>>;
const linesOf = (v: Rec): readonly Line[] => Array.isArray(v.value["includes"]) ? v.value["includes"] as readonly Line[] : [];
const BUILD = "build-";
const requestFor = (version: Rec): string => `put-version-${version.id}-into-use`;
const pieceId = (version: Rec, line: Line): string => `${BUILD}${version.id}-${String(line["id"])}`;
/** The needs a line of a version serves: the one it names, or, where it names something the product can do, every need of the systems, because nothing ties the two. */
const servedBy = (read: Read, line: Line): readonly Rec[] => read(Requirement).filter((r) => counts(r) && (line["kind"] === "requirement" ? r.id === line["id"] : openOr(r, "constrains", "it") && !isLimit(r)));

export const makingAVersion: readonly [Writing, How] = [specOf(writing, E8_5_4_1), {
  title: "Execute IT service/solution development lifecycle",
  parts: {
    [Handoff.id]: {
      named: ["build-"],
      // How far a holder may go is for a person to say, and nothing is handed out before they have.
      first: true,
      prompt: "The version in the inputs carries one thing to make. Name the piece of work by what works once it is done. Write the checks that show its need is met: at least one a machine can run, and at least one where the holder shows it working. Where no need is shown, make the first check that its owner writes it down. Where the inputs hold nothing to make, the piece was taken out of the version, so say in the title that it is stopped.",
      items: (read, f: Facts) => {
        const standards: Item["from"][number] = [InstructionFile, read(InstructionFile).filter(counts)];
        const made = (about: string, from: Item["from"], needs: readonly Rec[], version: string): Item => ({
          about, from, settled: handedOut(f, about, from, {
            role: "builder", evidence: [`../../evidence/results/${about}.json`],
            inputs: [...standards[1].flatMap((s) => at(s, "path")), fileOf(VersionScope, version), ...needs.map((n) => fileOf(Requirement, n.id))],
          }),
        });
        const pieces = read(VersionScope).flatMap((v) => linesOf(v).map((line) => {
          const needs = servedBy(read, line);
          return made(pieceId(v, line), [[VersionScope, [{ ...v, value: { ...v.value, includes: [line] } }]], [Requirement, needs], standards], needs, v.id);
        }));
        const versions = f.records.get(placeOf(VersionScope)) ?? [];
        const stopped = toStop(f, BUILD, pieces).flatMap((h) => {
          // What went out is finished, whatever its pieces say, and a piece of a version that is gone rests on nothing.
          const v = versions.filter((x) => h.id.startsWith(`${BUILD}${x.id}-`)).toSorted((a, b) => b.id.length - a.id.length)[0];
          return v === undefined || v.value["status"] === "shipped" ? [] : [made(h.id, [[VersionScope, [{ ...v, value: { ...v.value, includes: [] } }]], standards], [], v.id)];
        });
        return [...pieces, ...stopped];
      },
      refuse: (_, item) => namesItsBusiness(item),
      question: "Somebody is to make this. What may they settle alone while they work, how many tries do they get before you look at it, and how much time or money may one try take, such as 2h or $20?",
      yes: withItsPage(() => []),
    },
    [ChangeRequest.id]: {
      named: ["put-version-"],
      prompt: "Ask for the version in the inputs to be put into use. Say what it adds, and what people might expect in it that is not there. Say which needs go unmet for as long as it is not in use. Where the version was replaced by another, say that the request is taken back. Do not say that it is finished or that it works.",
      items: (read, f) => {
        const asked = read(VersionScope).map((v): Item => {
          const about = requestFor(v), needs = [...new Set(linesOf(v).flatMap((line) => servedBy(read, line)))];
          return { about, from: [[VersionScope, [v]], [Requirement, needs]], settled: { type: "normal", ...putForward(f, about, linesOf(v).map((line) => pieceId(v, line))) } };
        });
        const gone = (f.records.get(placeOf(VersionScope)) ?? []).filter((v) => v.value["status"] === "superseded");
        return [...asked, ...toTakeBack(f, "put-version-", asked).flatMap((r) => gone.filter((v) => requestFor(v) === r.id).map((v): Item => ({ about: r.id, from: [[VersionScope, [v]], [Requirement, []]], settled: { type: "normal", ...takenBack } })))];
      },
      written: isForward,
    },
  },
}];
