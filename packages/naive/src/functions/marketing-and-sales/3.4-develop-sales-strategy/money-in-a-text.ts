// The sums of money a text names, for the requests and the questions of 3.4 that have to carry one, or none. Pure.
const CURRENCIES: ReadonlySet<string> = new Set(Intl.supportedValuesOf("currency"));
/** Whether a unit is a currency, by its ISO 4217 code. */
export const isCurrency = (unit: string | undefined): unit is string => unit !== undefined && CURRENCIES.has(unit);
/** The sums of money a text puts in figures, such as USD 12,000. */
export const moneyIn = (text: string): readonly { readonly currency: string; readonly amount: number }[] =>
  [...text.replace(/(?<=\d),(?=\d{3})/g, "").matchAll(/\b([A-Z]{3}) ?(\d+(?:[.]\d+)?)/g)].flatMap((m) => isCurrency(m[1]) ? [{ currency: m[1], amount: Number(m[2]) }] : []);
