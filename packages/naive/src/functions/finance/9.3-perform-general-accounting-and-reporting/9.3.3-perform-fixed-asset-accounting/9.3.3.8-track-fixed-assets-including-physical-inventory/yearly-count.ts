// 9.3.3.8: the yearly count of the assets the business holds, and a finding on each one the register says is lost.
import type { Facts } from "../../../../../engine/program/program.ts";
import { wantIn, type About } from "../../../../../engine/program/request-id.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { requestOf, withWord, type Guarded, type Want } from "../../../asks-for-records.ts";
import { amountInWords, totalOf, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";

const FROM = "9.3.3.8";
type Asset = Kept<FixedAsset>;
const toFind = (f: Facts): readonly Asset[] => kept(f, FixedAsset).filter((a) => a.value.status !== "disposed");
const lost = (f: Facts): readonly Asset[] => kept(f, FixedAsset).filter((a) => a.value.status === "disposed" && a.value.disposal?.method === "lost");
const costOf = ({ value: { cost, currency } }: Asset) => ({ value: cost, currency });

const whereToLook = ({ id, value: { name, serial, location, custodian } }: Asset): string => {
  const who = `${name} (${[id, serial].filter(Boolean).join(", ")})`, holder = custodian ? ` with ${custodian}` : "";
  return location ? `${who} should be at ${location}${holder}.` : `Nobody has said where ${who} is kept${holder}, so ask before it is called missing.`;
};
/** What this year's request for the count is named after, once there is one. It keeps its name when the first asset it names is sold. */
const countedFrom = (f: Facts, due: string): About | undefined => kept(f, Request).flatMap((r) => { const want = r.value.from === FROM ? wantIn(r.id) : null; return want?.due === due && want.about ? [{ type: FixedAsset, id: want.about.id }] : []; })[0];
/** One count a year, due by its last day and named after the first asset to look for. An empty register has no asset to name. */
const count = (f: Facts): readonly Want[] => {
  if (!kept(f, FixedAsset).length) return [{ type: FixedAsset, basis: [], about: "There is no register to count against. List every asset that is there and enter each one." }];
  const [first] = toFind(f), due = `${f.today.slice(0, 4)}-12-31`;
  return first ? [{ type: FixedAsset, subject: countedFrom(f, due) ?? withWord({ type: FixedAsset, id: first.id }, "count"), due, basis: toFind(f).map((a) => a.id), about: ["Look for each asset and put the register right where one has moved, is gone or is not listed.", ...toFind(f).map(whereToLook)].join(" ") }] : [];
};
const finding = (a: Asset): Want => ({
  type: AuditFinding, subject: { type: FixedAsset, id: a.id }, basis: [a.id],
  about: `${a.value.name} (${a.id}) was lost on ${a.value.disposal?.date}. It cost ${amountInWords(costOf(a))} and ${a.value.holds_data && a.value.disposal?.wiped !== true ? "it held data, so the finding is major" : "no data went with it, so the finding is minor"}. Every asset on the register must be found.`,
});
const wants = (f: Facts): readonly Want[] => [...count(f), ...lost(f).map(finding)];

export const countAndFindings: Guarded = {
  from: FROM, types: [FixedAsset, AuditFinding], bare: true, reads: [], mayRead: [FixedAsset],
  ready: goodEnough({
    says: "the register says where some asset is kept, or has none to look for", needs: [], weighs: [FixedAsset],
    lacking: (f) => toFind(f).filter((a) => !a.value.location).map((a) => `the place where fixed-asset ${a.id} is kept`),
    opens: (f) => !toFind(f).length || toFind(f).some((a) => a.value.location),
  }),
  wants,
  // The year is over, there is nothing left to look for, or a lost asset was found.
  over: (r, f) => !wants(f).some((w) => requestOf(w) === r.id),
};
export const countFigures = (f: Facts): Figures => ({ "How many assets the count should find, how many are lost, and what the lost ones cost": { toFind: toFind(f).length, lost: lost(f).length, lostCost: totalOf(lost(f).map(costOf)) } });
