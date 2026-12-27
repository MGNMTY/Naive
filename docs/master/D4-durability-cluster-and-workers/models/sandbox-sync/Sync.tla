---- MODULE Sync ----
\* `naive workers sandbox sync` (packages/naive/src/engine/agents/openshell-bridge.ts) for one worker, step by step, with
\* two syncs started at once and a sync that can be killed between any two steps. models/hosted-worker/Worker.tla takes a
\* create and its log line as one step; this model is why it may.
\*
\* Fixes names the two repairs:
\*   "lock"   one sync runs at a time, and a dead sync's lock is taken over
\*   "early"  the sandbox's id is logged as soon as the host gives it, before its policy is applied
\* The host makes the sandbox and answers its id in one step here. A sync killed while the host is still making one is
\* outside the model: its id was never printed, so no log can name it.
EXTENDS Naturals, FiniteSets

CONSTANTS Syncs, MaxIds, Fixes

Ids == 1..MaxIds
None == 0

VARIABLES
  status,   \* the worker: active or ended
  lock,     \* the sync that holds the lock, or "free"
  pc,       \* where each sync is: idle, reads, makes, readies, dead
  id,       \* the sandbox each sync just made
  todo,     \* what each sync read as pending: create, delete or none
  shell,    \* at the host: id -> none, running or deleted
  logged,   \* ids the log names as made and not deleted
  done,     \* the pending actions the log says were applied
  deaths,   \* how many syncs were killed
  nextId

vars == <<status, lock, pc, id, todo, shell, logged, done, deaths, nextId>>

Init == /\ status = "active" /\ lock = "free" /\ pc = [p \in Syncs |-> "idle"] /\ id = [p \in Syncs |-> None]
        /\ todo = [p \in Syncs |-> "none"] /\ shell = [i \in Ids |-> "none"] /\ logged = {} /\ done = {}
        /\ deaths = 0 /\ nextId = 1

End == /\ status = "active" /\ status' = "ended"
       /\ UNCHANGED <<lock, pc, id, todo, shell, logged, done, deaths, nextId>>

Pending == IF status = "ended" THEN (IF "delete" \in done THEN "none" ELSE "delete")
           ELSE (IF "create" \in done THEN "none" ELSE "create")

\* A sync starts by reading the log.
Read(p) == /\ pc[p] = "idle" /\ Pending # "none"
           /\ (IF "lock" \notin Fixes \/ lock = "free" THEN TRUE ELSE pc[lock] = "dead")
           /\ lock' = (IF "lock" \in Fixes THEN p ELSE lock)
           /\ todo' = [todo EXCEPT ![p] = Pending] /\ pc' = [pc EXCEPT ![p] = "reads"]
           /\ UNCHANGED <<status, id, shell, logged, done, deaths, nextId>>

\* Whatever the log names is deleted first, one at a time, each logged. The delete and its line are one step here, because a
\* delete asked for again is answered as done.
Clear(p) == /\ pc[p] = "reads" /\ logged # {}
            /\ \E i \in logged : shell' = [shell EXCEPT ![i] = "deleted"] /\ logged' = logged \ {i}
            /\ UNCHANGED <<status, lock, pc, id, todo, done, deaths, nextId>>

Leave(p) == /\ pc' = [pc EXCEPT ![p] = "idle"] /\ lock' = (IF lock = p THEN "free" ELSE lock)

Deleted(p) == /\ pc[p] = "reads" /\ todo[p] = "delete" /\ logged = {} /\ done' = done \cup {"delete"} /\ Leave(p)
              /\ UNCHANGED <<status, id, todo, shell, logged, deaths, nextId>>

Make(p) == /\ pc[p] = "reads" /\ todo[p] = "create" /\ logged = {} /\ nextId <= MaxIds
           /\ shell' = [shell EXCEPT ![nextId] = "running"] /\ id' = [id EXCEPT ![p] = nextId] /\ nextId' = nextId + 1
           /\ pc' = [pc EXCEPT ![p] = "makes"]
           /\ UNCHANGED <<status, lock, todo, logged, done, deaths>>

LogId(p) == /\ pc[p] = "makes" /\ pc' = [pc EXCEPT ![p] = "readies"]
            /\ logged' = (IF "early" \in Fixes THEN logged \cup {id[p]} ELSE logged)
            /\ UNCHANGED <<status, lock, id, todo, shell, done, deaths, nextId>>

Applied(p) == /\ pc[p] = "readies" /\ logged' = logged \cup {id[p]} /\ done' = done \cup {"create"} /\ Leave(p)
              /\ UNCHANGED <<status, id, todo, shell, deaths, nextId>>

\* SIGKILL after the policy step began, and at any point but the one the header leaves out: right between the host's
\* answer and the first line, when "early" is on, is the same as a kill while the host is still making the sandbox.
Die(p) == /\ deaths < 2 /\ pc[p] \in {"reads", "readies"} /\ pc' = [pc EXCEPT ![p] = "dead"] /\ deaths' = deaths + 1
          /\ UNCHANGED <<status, lock, id, todo, shell, logged, done, nextId>>
\* A person runs the command again.
Again(p) == /\ pc[p] = "dead" /\ lock # p /\ pc' = [pc EXCEPT ![p] = "idle"]
            /\ UNCHANGED <<status, lock, id, todo, shell, logged, done, deaths, nextId>>

Next == End \/ \E p \in Syncs : Read(p) \/ Clear(p) \/ Deleted(p) \/ Make(p) \/ LogId(p) \/ Applied(p) \/ Die(p) \/ Again(p)

Spec == Init /\ [][Next]_vars

\* Rules
Quiet == \A p \in Syncs : pc[p] \in {"idle", "dead"}
\* Once no sync is working, every sandbox at the host is one the log names.
EveryLiveSandboxIsLogged == Quiet => \A i \in Ids : shell[i] = "running" => i \in logged
AtMostOneRunning == Cardinality({i \in Ids : shell[i] = "running"}) <= 1
EndedLeavesNoSandbox == (Quiet /\ "delete" \in done) => \A i \in Ids : shell[i] # "running"
====
