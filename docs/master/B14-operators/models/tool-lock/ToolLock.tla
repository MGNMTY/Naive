---- MODULE ToolLock ----
\* One element whose mechanism role requires one tool, one connection that can fill it, the role's tooling
\* (whether the business configured the role for that connection), and one run of the element's program.
\* The run holds a sandbox policy that names the connection or not.
\* FRESH = TRUE: every outside call reads the connection's state at the call, not only the policy taken at start.
\* The tooling reaches a call only through the policy, as a sandbox policy names connections and nothing else.
\* NARROW = TRUE: taking the connection out of the role's tooling reaches a running worker's policy in the same act.
\* DEGRADED_CALLS = TRUE: a failing connection counts as usable for a call, and the policy names it.
\* DEGRADED_LOCKS = TRUE: a failing connection locks the element, as a missing one does.
\* LOCK_AT_START = TRUE: a run starts only while the element is not locked.
\* PARK_ASKS = TRUE: a run that parks on a tool gap raises a request to a person in the same step.
EXTENDS Naturals
CONSTANTS FRESH, NARROW, DEGRADED_CALLS, DEGRADED_LOCKS, LOCK_AT_START, PARK_ASKS
VARIABLES conn, tooling, run, policy, asked, callOk, startOk
vars == <<conn, tooling, run, policy, asked, callOk, startOk>>

Statuses == {"declared", "connected", "failing", "revoked"}

\* The truth for a call: the role may reach a connected connection.
Usable == conn = "connected" /\ tooling
\* The truth for a start: the required tool is bound or degraded, never unmet (EE-487, answer 2).
Degraded == conn = "failing" /\ tooling
Startable == Usable \/ Degraded
\* What the code lets a call through on. With DEGRADED_CALLS = TRUE a failing connection counts too.
Reachable == conn = "connected" \/ (DEGRADED_CALLS /\ conn = "failing")
\* What the policy names: a reachable connection in the role's tooling.
Bound == Reachable /\ tooling
\* The element is locked while its required tool is unmet: computed, never stored. Degraded is open.
Locked == ~(Usable \/ (~DEGRADED_LOCKS /\ Degraded))

Init == conn = "declared" /\ tooling = FALSE /\ run = "idle" /\ policy = FALSE
        /\ asked = FALSE /\ callOk = TRUE /\ startOk = TRUE

\* A person's acts (EE-310, EE-311). Calls failing and succeeding again are observations.
Connect == conn = "declared" /\ conn' = "connected" /\ UNCHANGED <<tooling, run, policy, asked, callOk, startOk>>
Fail == conn = "connected" /\ conn' = "failing" /\ UNCHANGED <<tooling, run, policy, asked, callOk, startOk>>
Recover == conn = "failing" /\ conn' = "connected" /\ UNCHANGED <<tooling, run, policy, asked, callOk, startOk>>
Revoke == conn \in {"connected", "failing"} /\ conn' = "revoked" /\ UNCHANGED <<tooling, run, policy, asked, callOk, startOk>>
Widen == ~tooling /\ tooling' = TRUE /\ UNCHANGED <<conn, run, policy, asked, callOk, startOk>>
Tighten == tooling /\ tooling' = FALSE
           /\ policy' = (IF NARROW THEN FALSE ELSE policy)
           /\ UNCHANGED <<conn, run, asked, callOk, startOk>>

\* The run starts, on a bound or a degraded tool. Its sandbox policy names the connection when the code counts it bound,
\* so a run started on a degraded tool holds a policy without it, and parks if it comes to need it.
Start == run = "idle" /\ (LOCK_AT_START => ~Locked)
         /\ run' = "running" /\ policy' = Bound /\ startOk' = Startable
         /\ UNCHANGED <<conn, tooling, asked, callOk>>
\* The worker calls out. callOk records whether the call happened while the connection was usable.
Call == run = "running" /\ policy /\ (FRESH => Reachable)
        /\ callOk' = Usable
        /\ UNCHANGED <<conn, tooling, run, policy, asked, startOk>>
\* The run meets a tool gap and parks.
Park == run = "running" /\ ~(policy /\ Reachable)
        /\ run' = "parked" /\ asked' = PARK_ASKS
        /\ UNCHANGED <<conn, tooling, policy, callOk, startOk>>
\* A person connected or widened, so the run resumes with a policy read again.
Resume == run = "parked" /\ Bound
          /\ run' = "running" /\ policy' = Bound /\ asked' = FALSE
          /\ UNCHANGED <<conn, tooling, callOk, startOk>>
Finish == run = "running" /\ run' = "done" /\ UNCHANGED <<conn, tooling, policy, asked, callOk, startOk>>
Done == run = "done" /\ UNCHANGED vars

Next == Connect \/ Fail \/ Recover \/ Revoke \/ Widen \/ Tighten \/ Start \/ Call \/ Park \/ Resume \/ Finish \/ Done

\* Every outside call happens while the connection is connected and in the role's tooling.
CallOnlyWhenUsable == callOk
\* No run starts while the element's required tool is unmet.
NoStartWhileLocked == startOk
\* A degraded tool never locks the element: a run of it may start.
DegradedRuns == Degraded => ~Locked
\* A run parked on a tool gap has an open request to a person.
ParkedIsAsked == run = "parked" => asked
TypeOK == conn \in Statuses /\ tooling \in BOOLEAN /\ run \in {"idle", "running", "parked", "done"}
          /\ policy \in BOOLEAN /\ asked \in BOOLEAN /\ callOk \in BOOLEAN /\ startOk \in BOOLEAN
====
