// The record types that are worked out each time somebody reads one, and are kept nowhere (EE-639).
//
//   COMPUTED_ON_READ        their ids
//   isComputedOnRead(id)    whether a record type is one of them
//   computedAt(path)        the one of them whose address a logical path is, or null
//
// The data model still gives each one its paths, because a path is the address its route answers at and the name other
// records cite it by. No file sits there. packages/naive/src/store/record-write.ts refuses to write one,
// packages/naive/src/router/computed.ts works one out for a read, and
// packages/naive/src/checks/check-record-obligations.ts fails when one has a table or a file again.

/** The record types nothing stores. A type joins this list when its computation exists and its readers use it. */
export const COMPUTED_ON_READ = [] as const satisfies readonly string[];
