# A real run of a build's assurance case

Recorded on 2027-01-01 against GitHub itself, for the build `first-pass-yield` after its pull request landed (EE-801). No part of it is a stand-in.

```text
$ node packages/daedalus/src/ports/bin.ts state --base c41d1b0af1e --head 1533d4f9469 --repo MGNMTY/Naive --pr 2119 --case
first-pass-yield can be relied on: an assurance case in the words of OMG SACM 2.3, with which no conformance is claimed
  claims by what they are declared: asserted 50, needsSupport 7, assumed 0, defeated 0

needsSupport  first-pass-yield can be relied on: The build first-pass-yield does what its record asks of it, and is on main.
  needsSupport  Requirement Item::Described: The Requirement Item is ready to be implemented.
    needsSupport  The Requirement Item is justified as necessary and achievable.
        no reviewer and no person has judged it
    needsSupport  The Requirement Item is described clearly, concisely, and consistently.
        no reviewer and no person has judged it
    needsSupport  The Requirement Item does not specify a design or solution.
        no reviewer and no person has judged it
    asserted  5 more
  needsSupport  Software System Element::Interfaces Agreed: The Software System Elements interfaces have been agreed.
    needsSupport  It has been specified how other Software System Elements should interact with the Software System Element.
        no reviewer and no person has judged it
    asserted  4 more
  needsSupport  Task::Identified: The task has been identified and is ready to be done.
    needsSupport  It is clear whether the task is a full team task, group task or individual task.
        its record does not say who does the task
    needsSupport  The effort required to complete the task has been estimated and agreed.
        its record gives no estimate of its tokens
    asserted  4 more
  needsSupport  Task::In Progress: The task has been accepted by one or more team members and work has started.
    needsSupport  A target completion date for the task has been agreed.
        its record names no day to finish by
    asserted  3 more
  asserted  Requirement Item::Identified: so is all it rests on (4)
  asserted  Requirement Item::Implemented: so is all it rests on (3)
  asserted  Requirement Item::Verified: so is all it rests on (2)
  asserted  Software System Element::Identified: so is all it rests on (5)
  asserted  Software System Element::Developed: so is all it rests on (4)
  asserted  Software System Element::Ready: so is all it rests on (4)
  asserted  Task::Done: so is all it rests on (1)
  asserted  its rules: so is all it rests on (11)

Evidence
  [1] its plan line, 1533d4f9469, 2026-12-31T23:23:42+00:00
      by claude-code:session_01LJHEfvVBfBRVyxymhnSwi8
      docs/master/five-step/2026-12-31-first-pass-yield.json
  [2] its build record, 1533d4f9469, 2026-12-31T23:24:08+00:00
      by claude-code:session_01LJHEfvVBfBRVyxymhnSwi8
      docs/master/daedalus/builds/first-pass-yield.json
  [3] the preflight's run on its pushed head, 1533d4f9469, 2026-12-31T23:57:15Z
      by GitHub Actions
      from the check preflight, 2026-12-31T23:56:00Z to 2026-12-31T23:57:15Z
      https://github.com/MGNMTY/Naive/actions/runs/53058539006/job/164297571910
  [4] its commits, 1533d4f9469, 2026-12-31T23:24:08+00:00
      by claude-code:session_01LJHEfvVBfBRVyxymhnSwi8 with git
      c41d1b0af1e..1533d4f9469
  [5] the views and what each uses, 1533d4f9469, 2026-12-31T23:24:08+00:00
      by claude-code:session_01LJHEfvVBfBRVyxymhnSwi8
      docs/master
  [6] the tests' run on its pushed head, 1533d4f9469, 2027-01-01T00:10:00Z
      by GitHub Actions
      from the check test, 2027-01-01T00:09:57Z to 2027-01-01T00:10:00Z
      https://github.com/MGNMTY/Naive/actions/runs/53058539055/job/164302797427
  [7] the independent verifier's verdict on its head, 1533d4f9469, 2027-01-01T00:08:16Z
      by github-actions[bot]
      https://github.com/MGNMTY/Naive/pull/2119#issuecomment-8268678078
  [8] pull request 2119, 1533d4f9469, 2027-01-01T00:33:40Z
      by tchjhnsn
      https://github.com/MGNMTY/Naive/pull/2119
  [9] the tests' run on it joined with main, 6738df8903c, 2027-01-01T00:34:23Z
      by GitHub Actions
      from the check test, 2027-01-01T00:34:20Z to 2027-01-01T00:34:23Z
      https://github.com/MGNMTY/Naive/actions/runs/53062906980/job/164312192232
  [10] the activities of a build, 1533d4f9469, 2026-12-31T00:24:06+00:00
      by tchjhnsn
      packages/daedalus/src/essence/activities.ts
```
