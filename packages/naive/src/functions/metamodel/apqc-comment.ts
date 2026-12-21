// How an element module names an element and carries APQC's words (EE-483): the export name of an element, and the
// two comment lines above it. Pure, and here in the metamodel so that the generator that writes the modules and the
// check that reads them share one spelling without the check importing the generator.

/** The export name of an element: e plus its hierarchy id with underscores. */
export const nameOf = (id: string): string => `e${id.replace(/\.0$/, "").replaceAll(".", "_")}`;

/** APQC's words for one element as the two comment lines that sit above it. One line each, so a check can compare them byte for byte. Pure. */
export const apqcComment = (pcf: number, name: string, definition: string): string[] => [
  `// APQC PCF 8.0, element ${pcf}, name: ${JSON.stringify(name)}`,
  `// APQC PCF 8.0, element ${pcf}, definition: ${JSON.stringify(definition)}`,
];
