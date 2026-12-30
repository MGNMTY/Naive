// A path pattern is turned into a regular expression once. The same few hundred patterns are asked for again for each
// file of a business, and building one costs far more than testing a path with it.

/** Enough for every pattern of the data model many times over, so a server that never stops holds no more than this. */
const HELD = 10_000;

/** `make`, asked only once for each pattern. Every caller gets the same expression, so `make` may not return one with the flag g or y, which remember a place. */
export function oncePerPattern(make: (pattern: string) => RegExp): (pattern: string) => RegExp {
  const held = new Map<string, RegExp>();
  return (pattern) => {
    const known = held.get(pattern);
    if (known !== undefined) return known;
    if (held.size >= HELD) held.clear();
    const made = make(pattern);
    if (made.global || made.sticky) throw new TypeError(`the expression of ${pattern} remembers a place, so it cannot be shared`);
    held.set(pattern, made);
    return made;
  };
}
