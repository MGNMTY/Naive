# A builder reads the state of each build of a change, and what is still in the way

Who: a builder who wants to know where a change stands. Code at `a66ff8aab1`, on 2026-12-28. Every step went as it should.

## 1. I ask where a change with no code stands, and it says it is not a build

Layers: state. As it should be.

```
$ node packages/daedalus/src/essence/state.ts --base HEAD --head HEAD
not a build (nothing changed): it has none of the four things
(exit 0)
```

## 2. I ask where this change stands without naming its pull request

Layers: state. As it should be.

```
$ node packages/daedalus/src/essence/state.ts --base origin/main --head HEAD
essence-states
  Requirement Item: (no state)   Software System Element: (no state)   Task: Identified
  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there
  Requirement Item::Identified: its value is clear: the plan line its record names is not on main
  Requirement Item::Described: it is described clearly and consistently: a view it realizes is not on main and verified
  Requirement Item::Described: it is justified as necessary: not judged yet, because an earlier gate fails
  Requirement Item::Described: its impact is understood: not judged yet, because an earlier gate fails
  Requirement Item::Described: it can be tested: not judged yet, because an earlier gate fails
  Requirement Item::Implemented: it is developed and tested as agreed: not judged yet, because an earlier gate fails
  Requirement Item::Implemented: a version with it is available: the tests have not passed on its pushed head
  Requirement Item::Verified: tests of acceptable quality were run: the independent verifier has not passed its head
  Requirement Item::Verified: the report is kept: it is not on main
  Software System Element::Identified: its place in the system is clear: no plan line on main names its files
  Software System Element::Interfaces Agreed: its interfaces are defined and agreed: not judged yet, because an earlier gate fails
  Software System Element::Developed: it conforms to its interfaces: not judged yet, because an earlier gate fails
  Software System Element::Developed: it passes its tests: the tests have not passed on its pushed head
  Software System Element::Ready: all the required testing is complete: the independent verifier has not passed its head
  Software System Element::Ready: it is available for use: it is not on main
  Task::In Progress: a builder has accepted it: nobody holds its claim
  Task::Done: its finish condition is met as agreed: it is not on main with its acceptance tests passing
(exit 0)
```

## 3. I mistype the pull request number

Layers: state. As it should be.

```
$ node packages/daedalus/src/essence/state.ts --pr abc
refused (usage): --pr is a pull request number: got "abc"
(exit 1)
```
