---- MODULE Consumer ----
\* The consumer lifecycle of one Daedalus capability (the named first consumer check).
\* A capability is a published member of Daedalus's provided interface: a rule id, a node kind, a program or a
\* part of the standard. A consumer is an idea, a view or a roadmap item that declares a `uses` edge at that
\* member in its own interface.json. The capability is pulled, never pushed: it is born as a consumer's
\* interface request, and it is flagged unused when it sits in releases with no `uses` edge on it.
\*
\* Constants:
\*   N              how many releases a capability may sit with no consumer before it is flagged
\*   PullOnly       TRUE: a capability can only be born from a consumer's request. FALSE: it can be pushed.
\*   FlagUnused     TRUE: the check flags an unused capability. FALSE: the check never flags.
\*   RetireGuarded  TRUE: a capability is retired only while flagged. FALSE: it can be retired under a live use.
EXTENDS Naturals
CONSTANTS N, PullOnly, FlagUnused, RetireGuarded
Consumers == {"c1", "c2"}
VARIABLES stage, uses, asked, since
vars == <<stage, uses, asked, since>>

\* stage: none (nothing exists), asked (a request is filed), built (code on main), released (in a release tag),
\* gone (retired by a five-step delete). `uses` is the set of consumers whose interface.json points at it.
\* `asked` records that it was born from a request. `since` counts releases cut since it first shipped.
Init == stage = "none" /\ uses = {} /\ asked = FALSE /\ since = 0

\* What the check reports, derived on every read and never stored, the way placement derives orphan.
Flagged == FlagUnused /\ stage = "released" /\ uses = {} /\ since >= N

\* A consumer files an interface request and declares its use in the same pull request. This is the pull.
Ask(c)    == stage = "none" /\ stage' = "asked" /\ uses' = uses \cup {c} /\ asked' = TRUE /\ UNCHANGED since
\* The kit writes a capability nobody asked for. Only reachable when PullOnly is off.
Push      == ~PullOnly /\ stage = "none" /\ stage' = "built" /\ UNCHANGED <<uses, asked, since>>
Build     == stage = "asked" /\ stage' = "built" /\ UNCHANGED <<uses, asked, since>>
Release   == stage = "built" /\ stage' = "released" /\ since' = 0 /\ UNCHANGED <<uses, asked>>
\* A later release of the kit is cut. The capability has now sat through one more.
Cut       == stage = "released" /\ since < N + 1 /\ since' = since + 1 /\ UNCHANGED <<stage, uses, asked>>
\* A consumer adds a `uses` edge after the fact, or drops one (its view is deleted, or it re-points the edge).
Adopt(c)  == stage \in {"built", "released"} /\ c \notin uses /\ uses' = uses \cup {c} /\ UNCHANGED <<stage, asked, since>>
Drop(c)   == c \in uses /\ uses' = uses \ {c} /\ UNCHANGED <<stage, asked, since>>
\* A person retires a flagged capability: the five-step delete, with the deletions check as its acceptance test.
Retire    == stage \in {"built", "released"} /\ (Flagged \/ ~RetireGuarded)
             /\ stage' = "gone" /\ UNCHANGED <<uses, asked, since>>
Done      == stage = "gone" /\ UNCHANGED vars

Next == (\E c \in Consumers : Ask(c) \/ Adopt(c) \/ Drop(c))
     \/ Push \/ Build \/ Release \/ Cut \/ Retire \/ Done
Spec == Init /\ [][Next]_vars

\* Rule 1: nothing exists that no consumer asked for. Capabilities are pulled.
PulledNotPushed == (stage # "none") => asked
\* Rule 2: a capability that has sat through N releases with no consumer is flagged.
UnusedIsFlagged == (stage = "released" /\ uses = {} /\ since >= N) => Flagged
\* Rule 3: the flag never lands on a capability a consumer uses. The placement check's truthfulness rule.
NeverFlagsUsed  == Flagged => (uses = {})
\* Rule 4: nothing is retired while a consumer still points at it.
NoDanglingUse   == (stage = "gone") => (uses = {})

\* Bound: `since` never needs to pass N + 1 to show the rule.
Bounded == since <= N + 1
====
