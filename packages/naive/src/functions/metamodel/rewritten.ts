// When an element is properly rewritten (EE-483), as pure rules. EL-3: its verb and its object hold no hole. EL-5:
// its object, and each other object of a name that joins two nouns, fills every part of its head noun's template, and no
// other part. EL-4 is held by the types and by the
// ontology: a head noun is an imported template (head-nouns.ts), and `headNounProblems` holds each template to a noun
// of the ontology. EL-6 is held by the types: a part names an imported handle or an owed name. EL-7 and EL-8 are
// `oursProblems` in prose.ts, since the name and the definition are printed, never stored.
import { isHole, type Element } from "./element.ts";
import { valueOf } from "./prose.ts";

/** True while an element is not rewritten: its object is still a hole. */
export const unwritten = (e: Element): boolean => isHole(e.object);

/** What is wrong with an element whose object is written (EL-3, EL-5). An element whose object is a hole claims nothing. Pure. */
export const rewriteProblems = (e: Element): string[] => {
  const o = valueOf(e.object);
  if (o === undefined) return [];
  const out: string[] = [];
  if (e.also !== undefined && isHole(e.also)) out.push(`${e.id}: EL-5: its other objects are a hole; fill them, or leave the slot out when the name holds one noun`);
  if (isHole(e.verb.content)) out.push(`${e.id}: EL-3: the verb is a hole`);
  for (const x of [o, ...(e.also === undefined ? undefined : valueOf(e.also)) ?? []]) {
    for (const part of Object.keys(x.head.parts)) {
      const slot = x.parts[part];
      if (slot === undefined) out.push(`${e.id}: EL-5: the ${x.head.noun} template's part ${part} is left out`);
      else if (isHole(slot)) out.push(`${e.id}: EL-5: the ${x.head.noun} template's part ${part} is a hole; fill it or say none with a reason`);
    }
    for (const part of Object.keys(x.parts)) if (!(part in x.head.parts)) out.push(`${e.id}: EL-5: ${part} is not a part of the ${x.head.noun} template`);
  }
  return out;
};
