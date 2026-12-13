// Writer processes that are not elements of the pilot (1.1.1). A record part is written by exactly one process; it may be any
// PCF process, in any L2 group. A writer outside the pilot is declared here, so the checker can tell it from a typo.
// Names are the PCF names (pcf.json). They have no element declaration yet: their reads and writes are not modelled.
export type ExternalWriter = { readonly id: string; readonly name: string; readonly why: string }
export const externalWriters: readonly ExternalWriter[] = [
  { id: "1.1.4.1", name: "Define the strategic vision", why: "decides what the venture is and where it operates: writes the venture's name and its jurisdictions (judgment call, Dec 12, 2026)" },
  { id: "1.2.5", name: "Create organizational design", why: "decides the venture's legal entity (judgment call, Dec 12, 2026)" },
]
