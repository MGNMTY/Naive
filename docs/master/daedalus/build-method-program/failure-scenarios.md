# Failure scenarios of the build method

Up: [The build method as a program](./README.md)

Each bug config of [MethodRun.tla](../models/method-run/MethodRun.tla) produces a shortest counterexample that the design closes:

1. **Agent skips person agreement (`skipagree.cfg`).** `skipagree.cfg` breaks `BuildRequiresPersonAgreement` in 5 states: `Start` -> `RunSurvey` -> `AdvanceSketch` -> `AgentSkipAgree` enters `build` while `agreedByPerson = FALSE`. The design closes this by exposing no transition from `sketch` to `build` and checking `wellFormedAgreement` on `person-agree`.
2. **Uncontested disputation (`uncontested.cfg`).** `uncontested.cfg` breaks `DisputationRequiresSurvey` in 3 states: `Start` -> `RunDisputation` runs a scholastic disputation with `surveyPositions = 0`. The design closes this in the pure code router: `contested` routes to `standards-survey` unless `surveyPositions >= 2`.
3. **Mid-run instruction drift (`midrundrift.cfg`).** `midrundrift.cfg` breaks `PinnedInstructionsImmutable` in 4 states: `Start` (pins v1) -> `UpgradeInstruction` (v2 enters force) -> `RunSurvey` reads v2 instead of pinned v1. The design closes this by pinning the bundle hash in the `method-run` node at `Start` and resolving every step's prompt strictly by its pinned hash.
4. **Builder self-verifies (`selfverify.cfg`).** `selfverify.cfg` breaks `IndependentVerifier` in 8 states: `Start` -> `RunSurvey` -> `AdvanceSketch` -> `RequestAgree` -> `PersonAgree` (`builder = agentA`) -> `AdvanceVerify` -> `VerifierPass` with `verifier = agentA`. The design closes this by rejecting `verifier-pass` in code whenever `verifier === builder`.
5. **No research before agreement (`unresearched.cfg`).** `unresearched.cfg` breaks `ResearchBeforeAgreement` in 5 states: a person is asked to agree to a sketch nobody checked against how such a thing is best built. `requestAgreement` in `packages/daedalus/src/method/run.ts` refuses until the practices have been run on our code.
6. **An experiment left for the builder (`openexperiment.cfg`).** `openexperiment.cfg` breaks `ResearchBeforeAgreement` in 5 states: the research found a question only running code can settle, and the sketch goes to a person with it open. `requestAgreement` refuses while an experiment is open, because a builder never designs.
7. **Research on an older sketch (`staleresearch.cfg`).** `staleresearch.cfg` breaks `ResearchBeforeAgreement` in 6 states: the sketch changes after its research and is agreed on the old findings. Every completed `sketch` step clears the research, so `requestAgreement` refuses until it is run again.

## Gap table

| # | State | Answer |
|---|---|---|
| 1 | answered | Scenario 3: an instruction changes while a run is live ([midrundrift.cfg](../models/method-run/midrundrift.cfg)) |
| 2 | answered | Scenario 7: the sketch changes after its research ([staleresearch.cfg](../models/method-run/staleresearch.cfg)) |
| 3 | answered | A command starts a run, and code or an agent calls it, as [the view's Authority](./README.md#authority) says. None of these scenarios starts one by itself |
| 4 | answered | Scenario 2, no survey, and scenario 5, no research ([uncontested.cfg](../models/method-run/uncontested.cfg), [unresearched.cfg](../models/method-run/unresearched.cfg)) |
| 5 | answered | A run waits in `agree` until the person answers or it is cancelled ([the view's Behavior](./README.md#behavior)) |
| 6 | not applicable | Each scenario takes every event once. The view's own row 6 holds the question for a run |
| 7 | answered | Scenario 4: a builder passes their own work ([selfverify.cfg](../models/method-run/selfverify.cfg)) |
| 8 | not applicable | A scenario is a path the model checker found. The view's own row 8 holds the limits of a run |
| 9 | not applicable | Nothing leaves the box inside the method, as the view's own row 9 says |
| 10 | answered | Two runs on one target: the second is refused at its start ([the claim model](../models/claim/README.md)) |
| 11 | answered | A run can be cancelled from any live stage ([MethodRun.tla](../models/method-run/MethodRun.tla), `Cancel`) |
| 12 | answered | Scenario 1: an agent goes on without a person's agreement ([skipagree.cfg](../models/method-run/skipagree.cfg)) |
