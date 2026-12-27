// The range of a risk's expected loss: likelihood times impact (EE-212). Risks are ranked by money, not by ordinal scores
// (Hubbard), and no money figure goes without where it came from.
import type { Risk } from "../../../../../records/types/records.d.ts";

/** Expected loss over the next 12 months as a range: the low ends multiplied and the high ends multiplied. It carries
 *  the impact's label, its source or its estimate, so a figure computed from a guess still reads as one (EE-212). */
export const expectedLoss = (r: Risk) => {
  const { low, high, currency, ...label } = r.impact;
  return { low: r.likelihood.low * low, high: r.likelihood.high * high, currency, ...label };
};
