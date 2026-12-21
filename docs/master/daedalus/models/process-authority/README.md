# process-authority

Up: [the master design](../../../README.md)

The model of Daedalus's process order and authority split ([groundwork and who runs it](../../groundwork-and-who-runs-it/README.md), [EE-407](../../../../decisions/EE-407.json), [EE-408](../../../../decisions/EE-408.json)). Groundwork is pulled by a named first consumer before an idea enters the technical processes; program-owned processes are settled by deterministic code and person-owned processes are settled only by a person, never an agent. At the step bound the model stutters, so no config needs `-deadlock`.

| Config | Guard left out | Result |
|---|---|---|
| design.cfg | none | holds: `TypeOK`, `GroundworkPulledByConsumer`, `IdeaFollowsGroundwork`, `OnlyPersonSettlesHumanProcess` and `ValidatedRequiresPersonAndProgram` |
| groundworkunpulled.cfg | groundwork requires a named consumer pull | breaks: `GroundworkPulledByConsumer` fails when groundwork starts with no named consumer |
| ideabeforegroundwork.cfg | technical processes wait until groundwork is ready | breaks: `IdeaFollowsGroundwork` fails when an idea enters technical work before groundwork is ready |
| agentdecides.cfg | only a person settles human-owned processes | breaks: `OnlyPersonSettlesHumanProcess` and `ValidatedRequiresPersonAndProgram` fail when an agent settles validation |

The code it mirrors today: [`wellFormedAgreement` in `preflight.ts`](../../../../../packages/daedalus/scripts/preflight.ts#L188-L190) enforces that human-owned agreements carry a person decision or message id.
