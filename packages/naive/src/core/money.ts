// Amounts of money compared and added as the decimals a person wrote, never as floats. A record holds an amount as a
// JSON number, so each is read from its shortest decimal text into a whole number of one fixed, very small unit.

export interface Money { readonly value: number; readonly currency: string }

/** Enough places that every finite JSON number is a whole number of the unit. */
const PLACES = 340;

/** The amount a record's field holds, or null when it is none. */
export function moneyOf(x: unknown): Money | null {
  const m = (x !== null && typeof x === "object" ? x : {}) as { readonly value?: unknown; readonly currency?: unknown };
  return typeof m.value === "number" && typeof m.currency === "string" ? { value: m.value, currency: m.currency } : null;
}

/** An amount in whole units, so 0.1 and 0.2 make 0.3. */
export function exact(value: number): bigint {
  const [digits = "0", power = "0"] = String(value).split("e"), [whole = "0", part = ""] = digits.split(".");
  return BigInt(whole + part) * 10n ** BigInt(PLACES + Number(power) - part.length);
}

/** A sum of whole units that is not negative as a person reads it, such as `99.5 USD`. */
export function said(units: bigint, currency: string): string {
  const digits = units.toString().padStart(PLACES + 1, "0"), part = digits.slice(-PLACES).replace(/0+$/, "");
  return `${digits.slice(0, -PLACES)}${part && `.${part}`} ${currency}`;
}
