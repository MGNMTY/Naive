# A run of the bridge against a real OpenShell

What [`openshell-real.ts`](./openshell-real.ts) printed on 2026-12-29 at 01:12Z, copied and not written by hand. It ran over the bridge as it is beside this file: `git hash-object packages/naive/src/engine/agents/openshell-bridge.ts` begins with `bd402543878d`.

- **Real:** Docker Engine 29.10.2, the OpenShell gateway 0.1.11 with its own supervisor and sandbox images, NVIDIA's `openshell` command line 0.1.9, `naive workers sandbox sync` and `proposals` as processes, and a program inside each sandbox that tried to reach real hosts.
- **Not real:** the credentials were dummies. `openshell-prover` was not on the path. No outside tool answered: OpenShell let the allowed connection out, and that computer's network then closed it.

```text
openshell 0.1.9 against gateway 0.1.11
pass  a person activates a worker, and one sync leaves one sandbox, ready, with the two providers its policy names
pass  a program in it gets past OpenShell to the connected bank, and to no other host
      the bank: past OpenShell, then: other side closed
      another host: refused by OpenShell
pass  a second sync changes nothing
pass  the refused host becomes one decision, and once a person allows it the program gets past OpenShell to it
pass  a person revokes the bank, and one sync cuts it off in the same running sandbox and detaches its provider
pass  the rule the person allowed still holds after that change of policy
pass  a tool a person connects later is reached by the same sandbox
pass  suspend stops the sandbox
pass  resume makes a new sandbox and deletes the stopped one
pass  end deletes it
pass  a sync is killed while its `openshell sandbox create` runs, and has logged no sandbox as made
pass  a sync killed while OpenShell makes the sandbox leaves one running that the log already names
pass  the next sync deletes it and leaves the worker one sandbox
pass  a sync started the moment the other is killed leaves one sandbox too
pass  two syncs at once make one sandbox for one worker
pass  and none is left once it ends
pass  a gateway set to approve network rules by itself gets no worker, and keeps no sandbox
all passed
```
