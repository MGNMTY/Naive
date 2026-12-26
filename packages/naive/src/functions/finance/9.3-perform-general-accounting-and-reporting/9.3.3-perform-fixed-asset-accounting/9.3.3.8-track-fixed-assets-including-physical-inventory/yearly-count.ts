// 9.3.3.8: the yearly count of the assets the business holds, and a finding on each one the register says is lost.
import type { Facts } from "../../../../../engine/program/program.ts";
import { AuditFinding } from "../../../../../records/types/audit-finding.record.ts";
import { FixedAsset } from "../../../../../records/types/fixed-asset.record.ts";
import { requestOf, type Guarded, type Want } from "../../../asks-for-records.ts";
import { amountInWords, totalOf, type Figures } from "../../../figures-and-words.ts";
import { goodEnough, kept, type Kept } from "../../../records-of-a-run.ts";

type Asset = Kept<FixedAsset>;
const toFind = (f: Facts): readonly Asset[] => kept(f, FixedAsset).filter((a) => a.value.status !== "disposed");
const lost = (f: Facts): readonly Asset[] => kept(f, FixedAsset).filter((a) => a.value.status === "disposed" && a.value.disposal?.method === "lost");
const costOf = ({ value: { cost, currency } }: Asset) => ({ value: cost, currency });

const whereToLook = ({ id, value: { name, serial, location, custodian } }: Asset): string => {
  const who = `${name} (${[id, serial].filter(Boolean).join(", ")})`, holder = custodian ? ` with ${custodian}` : "";
  return location ? `${who} should be at ${location}${holder}.` : `Nobody has said where ${who} is kept${holder}, so ask before it is called missing.`;
};
/** One count a year. The year is in its name, because next year's count is a new thing to ask for. */
const count = (f: Facts): readonly Want[] => {
  const want = ({ type: FixedAsset, subject: `count-${f.today.slice(0, 4)}`, basis: toFind(f).map((a) => a.id) });
  if (!kept(f, FixedAsset).length) return [{ ...want, about: "There is no register to count against. List every asset that is there and enter each one." }];
  return toFind(f).length ? [{ ...want, about: ["Look for each asset and put the register right where one has moved, is gone or is not listed.", ...toFind(f).map(whereToLook)].join(" ") }] : [];
};
const finding = (a: Asset): Want => ({
  type: AuditFinding, subject: a.id, basis: [a.id],
  about: `${a.value.name} (${a.id}) was lost on ${a.value.disposal?.date}. It cost ${amountInWords(costOf(a))} and ${a.value.holds_data && a.value.disposal?.wiped !== true ? "it held data, so the finding is major" : "no data went with it, so the finding is minor"}. Every asset on the register must be found.`,
});
const wants = (f: Facts): readonly Want[] => [...count(f), ...lost(f).map(finding)];

export const countAndFindings: Guarded = {
  from: "9.3.3.8", types: [FixedAsset, AuditFinding], reads: [], mayRead: [FixedAsset],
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
