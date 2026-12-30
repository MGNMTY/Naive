// The words of OMG Essence 1.2 (formal/18-10-02) for the four things a build is: each state's name and description, and
// every item of its checklist, as Annex A gives them (EE-788). The words are the standard's and are never reworded. Its
// copyright notice and terms are in NOTICE.md beside this file. `the-standard-test.ts` fails when a word changes.

export const ESSENCE = {
  "Requirement Item": { section: "A.3.2.1", table: "Table A.5", states: [
    { name: "Identified", description: "A specific condition or capability that the Software System must address has been identified.", checkListItem: [
      "Requirement Item is briefly described.",
      "The Requirement Item is logged.",
      "The origin of the Requirement Item is clear.",
      "The value of implementing the Requirement Item is clear.",
    ] },
    { name: "Described", description: "The Requirement Item is ready to be implemented.", checkListItem: [
      "The Requirement Item is justified as necessary and achievable.",
      "The Requirement Item specification technique is selected.",
      "The Requirement Item is described clearly, concisely, and consistently.",
      "The Requirement Item is described in a verifiable way, and is possible to test.",
      "The Requirement Item is prioritized relative to its peers.",
      "The Requirement Item does not specify a design or solution.",
      "The Requirement Item is ready for development.",
      "The impact of implementing the Requirement Item is understood.",
    ] },
    { name: "Implemented", description: "The Requirement Item is implemented in the Software System and demonstrated to work.", checkListItem: [
      "The Software System Elements involved in the implementation of the Requirement Item are known.",
      "The development and developer testing of the code that implements the Requirement Item is complete.",
      "A version of the Software System implementing the Requirement Item is available for further demonstration and testing.",
    ] },
    { name: "Verified", description: "Successful implementation of the Requirement Item in the Software System has been confirmed.", checkListItem: [
      "Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed.",
      "Verification report is stored and available for future reference.",
    ] },
  ] },
  "Software System Element": { section: "A.3.2.3", table: "Table A.9", states: [
    { name: "Identified", description: "A system element has been identified as part of the Software System and its responsibilities and its position in the Software System are clear.", checkListItem: [
      "The need for the Software System Element is recognized.",
      "The Software System Element’s expected behavior and responsibilities in the Software System are clear.",
      "Any additional Software Systems that need this Software System Element are identified.",
      "The options about whether to buy or build the Software System Element have been explored.",
      "Any requirements and constraints on the Software System Element are known, such as performance requirements or memory utilization constraints.",
    ] },
    { name: "Interfaces Agreed", description: "The Software System Elements interfaces have been agreed.", checkListItem: [
      "Interfaces of the Software System Element with the other system elements are defined.",
      "Required interfaces of the Software System Element with other systems are defined.",
      "Buy or build decisions have been made.",
      "It has been specified how other Software System Elements should interact with the Software System Element.",
      "All externally detectable outcomes are specified including data that is returned and events that may be raised.",
    ] },
    { name: "Developed", description: "The Software System Element has been implemented and tested, and is believed to be ready for integration into the Software System.", checkListItem: [
      "The Software System Element has been implemented in a way that is conformant with its interfaces.",
      "The Software System Element implements the operations on its provided interfaces.",
      "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests.",
      "The Software System Element is available for integration into the Software System.",
    ] },
    { name: "Ready", description: "The Software System Element has been verified and is ready for live use as part of the Software System.", checkListItem: [
      "All the required testing on the Software System Element is complete.",
      "The Software System Element can interoperate with the other Software System Elements in the System.",
      "The Software System Element can interoperate with any external systems it communicates with.",
      "Software System Element is available for use in the live environment.",
    ] },
  ] },
  "Task": { section: "A.4.2.2", table: "Table A.13", states: [
    { name: "Identified", description: "The task has been identified and is ready to be done.", checkListItem: [
      "A portion of work has been clearly identified, isolated and named as a task.",
      "The objective of the task is clear.",
      "The activities that need to be done have been clearly described.",
      "It is clear whether the task is a full team task, group task or individual task.",
      "The completion criteria for the task are clearly defined.",
      "The effort required to complete the task has been estimated and agreed.",
    ] },
    { name: "In Progress", description: "The task has been accepted by one or more team members and work has started.", checkListItem: [
      "A team member has accepted and is progressing the task.",
      "The progress of the task is monitored.",
      "A target completion date for the task has been agreed.",
      "The amount of effort required to complete the task is being tracked.",
    ] },
    { name: "Done", description: "The work required to do the task has been completed.", checkListItem: [
      "The task is determined to be complete according to its agreed to completion criteria.",
    ] },
  ] },
  "Bug": { section: "A.3.2.2", table: "Table A.7", states: [
    { name: "Detected", description: "An error, fault or flaw in the Software System is observed and logged.", checkListItem: [
      "Bug has been reported and given a unique identifier.",
      "Details about the Bug, and the situation within which it occurred, have been reported.",
      "The severity of the Bug has been assessed.",
    ] },
    { name: "Located", description: "The cause of the Bug in the Software System has been found.", checkListItem: [
      "The Bug has been investigated and its impact assessed.",
      "The Software System Elements causing the Bug have been identified.",
      "The cost of fixing and testing the Bug has been estimated.",
      "The Bug is ready to be fixed.",
    ] },
    { name: "Fixed", description: "The Bug has been removed from the Software System.", checkListItem: [
      "The work required to correct the offending Software System Elements has been completed.",
      "A new Bug-free version of the Software System is available.",
      "The absence of the Bug has been verified.",
    ] },
    { name: "Closed", description: "The removal of the Bug from the Software System has been confirmed.", checkListItem: [
      "Tests, reviews or other appropriate activities have been undertaken to ensure that the Bug has been corrected or shown not to actually be an error, fault or flaw.",
      "The Bug management has been finalized.",
    ] },
  ] },
} as const;

export type Thing = keyof typeof ESSENCE;
/** One item of a thing's checklists, in the standard's words. */
export type Item<T extends Thing> = (typeof ESSENCE)[T]["states"][number]["checkListItem"][number];
