// The folder an element lives in, below its function's folder: everything about one element is there (its description in
// element.ts, a process's program.ts, its effects and its tests), and what several elements use is one folder up.

/** An element's own folder: its hierarchy id and APQC's name for it, `1.1.1-assess-the-external-environment`. Pure. */
export const elementFolder = (id: string, name: (id: string) => string): string =>
  `${id}-${name(id).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
/** An element's folder below its function's, a folder per level; empty for the function itself. Pure. */
export const nestedPath = (id: string, name: (id: string) => string): string =>
  id.endsWith(".0") ? "" : id.split(".").slice(1).map((_, i) => elementFolder(id.split(".").slice(0, i + 2).join("."), name)).join("/");
/** An element's module below its function's folder. Pure. */
export const elementFile = (id: string, name: (id: string) => string): string => [nestedPath(id, name), "element.ts"].filter(Boolean).join("/");
