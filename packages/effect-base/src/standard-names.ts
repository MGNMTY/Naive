// The shapes a standard's name takes in a sentence. Naive's standards catalog and Daedalus's citations both read them.

/** Standard-shaped names, so a standard the catalog does not hold is still seen. */
export const PATTERNS: readonly { readonly name: string; readonly re: RegExp }[] = [
  { name: "ISO, IEC or IEEE number", re: /\b(?:ISO|IEC|IEEE)(?:\/(?:ISO|IEC|IEEE))*\s+\d+(?:[.-]\d+)*(?::\d{4})?/g },
  { name: "WCAG version", re: /\bWCAG\s+\d+(?:\.\d+)?/g },
  { name: "OWASP project", re: /\bOWASP\s+[A-Z][A-Za-z0-9]*/g },
  { name: "RFC", re: /\bRFC\s?\d{3,5}\b/g },
];
