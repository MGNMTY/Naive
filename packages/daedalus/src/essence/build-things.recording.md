# A builder reads the state of each build of a change, and what is still in the way

Who: a builder who wants to know where a change stands. Code at `a54f838d1c`, with changes not committed, on 2026-12-30. Every step went as it should.

## 1. I ask where a change with no code stands, and it says it is not a build

Layers: state. As it should be.

```
$ node packages/daedalus/scripts/essence-state.ts --base HEAD --head HEAD
not a build (nothing changed): it has none of the four things
(exit 0)
```

## 2. I ask where a change with one build stands without naming its pull request

Layers: state. As it should be.

```
$ node packages/daedalus/scripts/essence-state.ts --base '2caedcb614a1f0dee13efef680b59c143e5569e4^' --head 2caedcb614a1f0dee13efef680b59c143e5569e4
new-rules-not-growth: rank 2, the most views that depend on a view it realizes (D11)
new-rules-not-growth
  Requirement Item: (no state)   Software System Element: (no state)   Task: Identified
  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there
  10 items are not asked of it, because it was planned before they could be answered, so each state says less than the standard's
  Requirement Item::Identified: "The value of implementing the Requirement Item is clear." the plan line its record names is not on main
  Requirement Item::Described: "The Requirement Item is described in a verifiable way, and is possible to test." its specification's model does not pass the model checker
  Requirement Item::Described: "The Requirement Item is ready for development." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "The development and developer testing of the code that implements the Requirement Item is complete." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "A version of the Software System implementing the Requirement Item is available for further demonstration and testing." the tests have not passed on its pushed head
  Requirement Item::Verified: "Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed." the independent verifier has not passed its head
  Requirement Item::Verified: "Verification report is stored and available for future reference." the verifier's report on its head cannot be opened
  Software System Element::Identified: "The Software System Element’s expected behavior and responsibilities in the Software System are clear." no plan line on main names its files
  Software System Element::Identified: "The options about whether to buy or build the Software System Element have been explored." it does not say what was looked at before building
  Software System Element::Interfaces Agreed: "Interfaces of the Software System Element with the other system elements are defined." not judged yet, because an earlier gate fails
  Software System Element::Interfaces Agreed: "Buy or build decisions have been made." no decision to build or buy is named
  Software System Element::Developed: "The Software System Element has been implemented in a way that is conformant with its interfaces." not judged yet, because an earlier gate fails
  Software System Element::Developed: "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests." the tests have not passed on its pushed head
  Software System Element::Developed: "The Software System Element is available for integration into the Software System." it does not join main cleanly, or it is a draft
  Software System Element::Ready: "All the required testing on the Software System Element is complete." the independent verifier has not passed its head
  Software System Element::Ready: "The Software System Element can interoperate with the other Software System Elements in the System." the tests have not passed on it joined with main
  Software System Element::Ready: "The Software System Element can interoperate with any external systems it communicates with." it does not say which outside systems it talks to
  Software System Element::Ready: "Software System Element is available for use in the live environment." it is not on main
  Task::In Progress: "A team member has accepted and is progressing the task." nobody holds its claim
  Task::In Progress: "The progress of the task is monitored." nobody holds its claim, so nothing watches it
  Task::In Progress: "The amount of effort required to complete the task is being tracked." its pull request does not say how many tokens were spent
  Task::Done: "The task is determined to be complete according to its agreed to completion criteria." it is not on main with its acceptance tests passing
sarif-located-findings: rank 2, the most views that depend on a view it realizes (D11)
sarif-located-findings
  Requirement Item: Identified   Software System Element: Identified   Task: Identified
  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there
  13 items are not asked of it, because it was planned before they could be answered, so each state says less than the standard's
  Requirement Item::Described: "The Requirement Item is described in a verifiable way, and is possible to test." its specification's model does not pass the model checker
  Requirement Item::Described: "The Requirement Item is ready for development." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "The Software System Elements involved in the implementation of the Requirement Item are known." none of its commits changes any code
  Requirement Item::Implemented: "The development and developer testing of the code that implements the Requirement Item is complete." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "A version of the Software System implementing the Requirement Item is available for further demonstration and testing." the tests have not passed on its pushed head
  Requirement Item::Verified: "Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed." the independent verifier has not passed its head
  Requirement Item::Verified: "Verification report is stored and available for future reference." the verifier's report on its head cannot be opened
  Software System Element::Interfaces Agreed: "Interfaces of the Software System Element with the other system elements are defined." not judged yet, because an earlier gate fails
  Software System Element::Developed: "The Software System Element has been implemented in a way that is conformant with its interfaces." not judged yet, because an earlier gate fails
  Software System Element::Developed: "The Software System Element implements the operations on its provided interfaces." none of its commits changes any code
  Software System Element::Developed: "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests." the tests have not passed on its pushed head
  Software System Element::Developed: "The Software System Element is available for integration into the Software System." it does not join main cleanly, or it is a draft
  Software System Element::Ready: "All the required testing on the Software System Element is complete." the independent verifier has not passed its head
  Software System Element::Ready: "The Software System Element can interoperate with the other Software System Elements in the System." the tests have not passed on it joined with main
  Software System Element::Ready: "Software System Element is available for use in the live environment." it is not on main
  Task::In Progress: "A team member has accepted and is progressing the task." nobody holds its claim
  Task::In Progress: "The progress of the task is monitored." nobody holds its claim, so nothing watches it
  Task::In Progress: "The amount of effort required to complete the task is being tracked." its pull request does not say how many tokens were spent
  Task::Done: "The task is determined to be complete according to its agreed to completion criteria." it is not on main with its acceptance tests passing
(exit 0)
```

## 3. I ask what to do next on it

Layers: state. As it should be.

```
$ node packages/daedalus/scripts/essence-state.ts --base '2caedcb614a1f0dee13efef680b59c143e5569e4^' --head 2caedcb614a1f0dee13efef680b59c143e5569e4 --to-do
new-rules-not-growth: rank 2, the most views that depend on a view it realizes (D11)
new-rules-not-growth
  Requirement Item: (no state)   Software System Element: (no state)   Task: Identified
  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there
  10 items are not asked of it, because it was planned before they could be answered, so each state says less than the standard's
  Requirement Item::Identified: "The value of implementing the Requirement Item is clear." the plan line its record names is not on main
  Requirement Item::Described: "The Requirement Item is described in a verifiable way, and is possible to test." its specification's model does not pass the model checker
  Requirement Item::Described: "The Requirement Item is ready for development." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "The development and developer testing of the code that implements the Requirement Item is complete." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "A version of the Software System implementing the Requirement Item is available for further demonstration and testing." the tests have not passed on its pushed head
  Requirement Item::Verified: "Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed." the independent verifier has not passed its head
  Requirement Item::Verified: "Verification report is stored and available for future reference." the verifier's report on its head cannot be opened
  Software System Element::Identified: "The Software System Element’s expected behavior and responsibilities in the Software System are clear." no plan line on main names its files
  Software System Element::Identified: "The options about whether to buy or build the Software System Element have been explored." it does not say what was looked at before building
  Software System Element::Interfaces Agreed: "Interfaces of the Software System Element with the other system elements are defined." not judged yet, because an earlier gate fails
  Software System Element::Interfaces Agreed: "Buy or build decisions have been made." no decision to build or buy is named
  Software System Element::Developed: "The Software System Element has been implemented in a way that is conformant with its interfaces." not judged yet, because an earlier gate fails
  Software System Element::Developed: "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests." the tests have not passed on its pushed head
  Software System Element::Developed: "The Software System Element is available for integration into the Software System." it does not join main cleanly, or it is a draft
  Software System Element::Ready: "All the required testing on the Software System Element is complete." the independent verifier has not passed its head
  Software System Element::Ready: "The Software System Element can interoperate with the other Software System Elements in the System." the tests have not passed on it joined with main
  Software System Element::Ready: "The Software System Element can interoperate with any external systems it communicates with." it does not say which outside systems it talks to
  Software System Element::Ready: "Software System Element is available for use in the live environment." it is not on main
  Task::In Progress: "A team member has accepted and is progressing the task." nobody holds its claim
  Task::In Progress: "The progress of the task is monitored." nobody holds its claim, so nothing watches it
  Task::In Progress: "The amount of effort required to complete the task is being tracked." its pull request does not say how many tokens were spent
  Task::Done: "The task is determined to be complete according to its agreed to completion criteria." it is not on main with its acceptance tests passing
  may start now: Record what is needed (a builder). Complete at Requirement Item::Identified, Software System Element::Identified
  waits: Write its specification (a builder), for Requirement Item::Identified
  waits: Agree its specification (a person), for Specification::Checked, Software System Element::Identified
  waits: Take the task (a builder), for Requirement Item::Described, Software System Element::Interfaces Agreed
  waits: Build it (a builder), for Task::In Progress, Requirement Item::Described, Software System Element::Interfaces Agreed
  waits: Verify it (the verifier), for Requirement Item::Implemented, Software System Element::Developed
  waits: Land it (the merge queue), for Verification Report::Passed, Software System Element::Developed
sarif-located-findings: rank 2, the most views that depend on a view it realizes (D11)
sarif-located-findings
  Requirement Item: Identified   Software System Element: Identified   Task: Identified
  GitHub was not asked: whether it is taken, tested, verified or landed is not known here, and counts as not there
  13 items are not asked of it, because it was planned before they could be answered, so each state says less than the standard's
  Requirement Item::Described: "The Requirement Item is described in a verifiable way, and is possible to test." its specification's model does not pass the model checker
  Requirement Item::Described: "The Requirement Item is ready for development." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "The Software System Elements involved in the implementation of the Requirement Item are known." none of its commits changes any code
  Requirement Item::Implemented: "The development and developer testing of the code that implements the Requirement Item is complete." not judged yet, because an earlier gate fails
  Requirement Item::Implemented: "A version of the Software System implementing the Requirement Item is available for further demonstration and testing." the tests have not passed on its pushed head
  Requirement Item::Verified: "Tests showing that the Requirement Item has been implemented to an acceptable level of quality have been successfully executed." the independent verifier has not passed its head
  Requirement Item::Verified: "Verification report is stored and available for future reference." the verifier's report on its head cannot be opened
  Software System Element::Interfaces Agreed: "Interfaces of the Software System Element with the other system elements are defined." not judged yet, because an earlier gate fails
  Software System Element::Developed: "The Software System Element has been implemented in a way that is conformant with its interfaces." not judged yet, because an earlier gate fails
  Software System Element::Developed: "The Software System Element implements the operations on its provided interfaces." none of its commits changes any code
  Software System Element::Developed: "The Software System Element has been verified as conformant with its interfaces by passing all its unit tests." the tests have not passed on its pushed head
  Software System Element::Developed: "The Software System Element is available for integration into the Software System." it does not join main cleanly, or it is a draft
  Software System Element::Ready: "All the required testing on the Software System Element is complete." the independent verifier has not passed its head
  Software System Element::Ready: "The Software System Element can interoperate with the other Software System Elements in the System." the tests have not passed on it joined with main
  Software System Element::Ready: "Software System Element is available for use in the live environment." it is not on main
  Task::In Progress: "A team member has accepted and is progressing the task." nobody holds its claim
  Task::In Progress: "The progress of the task is monitored." nobody holds its claim, so nothing watches it
  Task::In Progress: "The amount of effort required to complete the task is being tracked." its pull request does not say how many tokens were spent
  Task::Done: "The task is determined to be complete according to its agreed to completion criteria." it is not on main with its acceptance tests passing
  may start now: Write its specification (a builder). Complete at Specification::Checked
  waits: Agree its specification (a person), for Specification::Checked
  waits: Take the task (a builder), for Requirement Item::Described, Software System Element::Interfaces Agreed
  waits: Build it (a builder), for Task::In Progress, Requirement Item::Described, Software System Element::Interfaces Agreed
  waits: Verify it (the verifier), for Requirement Item::Implemented, Software System Element::Developed
  waits: Land it (the merge queue), for Verification Report::Passed, Software System Element::Developed
(exit 0)
```

## 4. I mistype the pull request number

Layers: state. As it should be.

```
$ node packages/daedalus/scripts/essence-state.ts --pr abc
refused (usage): --pr is a pull request number: got "abc"
(exit 1)
```
