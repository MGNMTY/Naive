// Where the proposals in each function's pcf/ modules came from (EE-337). A proposal names one of these; none is confirmed.
// The evidence itself is packages/naive/src/functions/metamodel/proposals.json, made on 2026-12-15 in the master design restructure.

/** Jev (jev-1.14.0) chose the MIT Process Handbook generic verb from the name and definition, the same answer in both option orders. */
export const JEV_GENERIC_VERB = "jev-1.14.0 MIT generic verb, same in both option orders";
/** A dependency parse of the name (spaCy en_core_web_sm): its verb, or the verb a light verb's object names (conduct testing = test). */
export const NAME_PARSE = "name parse, light verb resolved";
/** The output type the content verb's class suggests (compile and report: compiled; calculate and measure: computed; approve and select: decision; the rest: stored). The element's main output only. */
export const VERB_CLASS = "verb class of the content verb, main output only, unchecked";
/** A phrase of APQC's definition found by a cue (in accordance with, using, to, upon, if), its role chosen by Jev. */
export const DEFINITION_CUE = "APQC definition phrase by cue, role by jev-1.14.0";
/** Jev answered, for every pair of level 3 processes, what this one sends the other; kept at p >= 0.95, the top 15. Candidates, not declared arrows. */
export const PAIRWISE_ARROWS = "jev-1.14.0 pairwise process arrows, p >= 0.95, top 15";
/** A value the function view's contract page drafted for a rewritten element (EE-483), marked "drafted, person confirms" there: a suggestion until a person reads it. */
export const VIEW_DRAFT = "drafted on the function view's contract page, person confirms";
/** A slot of an element whose program is written: what the function view's contract page drafted, with what the program reads or writes and the page leaves out added. A suggestion until a person reads it. */
export const VIEW_AND_PROGRAM = "drafted on the function view's contract page, with what the written program reads and writes added, person confirms";
/** A slot read off the guards, checks and tasks of the element's written program: a suggestion until a person reads it. */
export const PROGRAM_SLOTS = "read off the element's written program, person confirms";
/** An object written with a head noun template drafted for it, where neither APQC's text nor a view gives its parts: a suggestion until a person reads it. */
export const TEMPLATE_DRAFT = "drafted with its head noun's template, person confirms";
/** A slot of an activity or a task chosen by a model from a closed list: the outputs, inputs, controls and role its own process has on the function view, read against what the view says the activity adds. A suggestion until a person reads it. */
export const CONTRACT_CHOICE = "chosen from its process's contract on the function view, person confirms";
