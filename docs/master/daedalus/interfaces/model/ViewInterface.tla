---- MODULE ViewInterface ----
\* The lifecycle of one published offer of a view (a member of one of its kind contracts) and
\* of an interface request, with consumer views that use the offer through a pinned `uses` edge.
\* State on main only moves through a merged pull request; the view-interface check gates the merge.
EXTENDS Naturals, FiniteSets

CONSTANTS Consumers,      \* views that may use the offer
          MaxVersion,     \* bound on changes to the published offer
          CheckOn,        \* the view-interface check gates every merge
          DeprecateFirst, \* removing a used offer needs deprecation and no uses
          OwnerOnly,      \* only the owner view, with a person's yes, publishes or answers
          RejectClears,   \* rejecting a request removes the uses that pointed at it
          MaxWait,        \* steps a request may stay unanswered before it escalates to a card
          Escalates       \* the program puts an overdue request on the owner's person's card

VARIABLES offer,     \* "absent" | "published" | "deprecated" | "removed"
          version,   \* the offer's derived version (hash of its published members), 0 when absent
          request,   \* "none" | "requested" | "approved" | "rejected"
          uses,      \* [Consumers -> "none" | "request" | "offer"]
          pin,       \* [Consumers -> Nat]  the version a use is pinned to
          publisher, \* "nobody" | "owner" | "caller"  who last published or answered
          wait,      \* steps the open request has waited
          escalated  \* the open request went to a person's card

vars == <<offer, version, request, uses, pin, publisher, wait, escalated>>

Init == /\ offer = "absent" /\ version = 0 /\ request = "none"
        /\ uses = [c \in Consumers |-> "none"] /\ pin = [c \in Consumers |-> 0]
        /\ publisher = "nobody" /\ wait = 0 /\ escalated = FALSE

\* What the check accepts on main.
Resolves(c, u, p, o, v, r) ==
    CASE u[c] = "none"    -> TRUE
      [] u[c] = "request" -> r \in {"requested", "approved"}
      [] u[c] = "offer"   -> o \in {"published", "deprecated"} /\ p[c] = v
CheckOK(u, p, o, v, r) == \A c \in Consumers : Resolves(c, u, p, o, v, r)
Gate(u, p, o, v, r) == CheckOn => CheckOK(u, p, o, v, r)

\* Every other step waits; when escalation is on, an overdue request escalates before anything else moves.
Due == request = "requested" /\ wait >= MaxWait /\ ~escalated
Tick == /\ (Escalates => ~Due)
        /\ wait' = IF request = "requested" THEN IF wait > MaxWait THEN wait ELSE wait + 1 ELSE 0

\* A consumer's design asks for an interface the owner has not published.
Ask(c) == /\ offer = "absent" /\ request \in {"none", "requested"} /\ uses[c] = "none"
          /\ request' = "requested" /\ uses' = [uses EXCEPT ![c] = "request"]
          /\ Gate(uses', pin, offer, version, request')
          /\ UNCHANGED <<offer, version, pin, publisher, escalated>> /\ Tick

\* The owner's person answers. With OwnerOnly off, the caller answers its own request.
Approve(who) == /\ request = "requested" /\ (OwnerOnly => who = "owner")
                /\ request' = "approved" /\ publisher' = who /\ wait' = 0
                /\ UNCHANGED <<offer, version, uses, pin, escalated>>
Reject == /\ request = "requested"
          /\ request' = "rejected" /\ publisher' = "owner" /\ wait' = 0
          /\ uses' = IF RejectClears THEN [c \in Consumers |-> IF uses[c] = "request" THEN "none" ELSE uses[c]] ELSE uses
          /\ UNCHANGED <<offer, version, pin, escalated>>

\* An unanswered request becomes a card for the owner's person; it never waits forever.
Escalate == /\ request = "requested" /\ wait >= MaxWait /\ ~escalated
            /\ escalated' = TRUE /\ UNCHANGED <<offer, version, request, uses, pin, publisher, wait>>

\* The owner publishes, after a person verifies the view. With OwnerOnly off a caller may.
\* Publishing moves every use that waited on the request onto the offer, pinned to version 1.
Publish(who) == /\ offer = "absent" /\ (OwnerOnly => who = "owner" /\ request # "requested")
                /\ offer' = "published" /\ version' = 1 /\ publisher' = who
                /\ uses' = [c \in Consumers |-> IF uses[c] = "request" THEN "offer" ELSE uses[c]]
                /\ pin' = [c \in Consumers |-> IF uses[c] = "request" THEN 1 ELSE pin[c]]
                /\ request' = IF request \in {"requested", "approved"} THEN "none" ELSE request
                /\ wait' = 0
                /\ Gate(uses', pin', offer', version', request')
                /\ UNCHANGED escalated

\* A consumer uses the published offer, pinned to its current version.
Use(c) == /\ offer = "published" /\ uses[c] = "none"
          /\ uses' = [uses EXCEPT ![c] = "offer"] /\ pin' = [pin EXCEPT ![c] = version]
          /\ UNCHANGED <<offer, version, request, publisher, escalated>> /\ Tick

\* The owner changes a published member. The pull request that does it re-pins the consumers it
\* read (Repinned) or leaves them; with the check on, leaving one stale refuses the merge.
Change(repinned) == /\ offer = "published" /\ version < MaxVersion
                    /\ version' = version + 1
                    /\ pin' = [c \in Consumers |-> IF uses[c] = "offer" /\ c \in repinned THEN version + 1 ELSE pin[c]]
                    /\ Gate(uses, pin', offer, version', request)
                    /\ UNCHANGED <<offer, request, uses, publisher, escalated>> /\ Tick

Drop(c) == /\ uses[c] # "none" /\ uses' = [uses EXCEPT ![c] = "none"]
           /\ UNCHANGED <<offer, version, request, pin, publisher, escalated>> /\ Tick

Deprecate == /\ offer = "published" /\ offer' = "deprecated"
             /\ UNCHANGED <<version, request, uses, pin, publisher, escalated>> /\ Tick

Remove == /\ offer \in {"published", "deprecated"}
          /\ DeprecateFirst => (offer = "deprecated" /\ \A c \in Consumers : uses[c] # "offer")
          /\ offer' = "removed"
          /\ Gate(uses, pin, offer', version, request)
          /\ UNCHANGED <<version, request, uses, pin, publisher, escalated>> /\ Tick

Done == /\ offer = "removed" /\ \A c \in Consumers : uses[c] = "none" /\ UNCHANGED vars

Next == \/ \E c \in Consumers : Ask(c) \/ Use(c) \/ Drop(c)
        \/ \E w \in {"owner", "caller"} : Approve(w) \/ Publish(w)
        \/ Reject \/ Escalate
        \/ \E r \in SUBSET Consumers : Change(r)
        \/ Deprecate \/ Remove \/ Done

\* ---- rules ----
TypeOK == offer \in {"absent", "published", "deprecated", "removed"} /\ request \in {"none", "requested", "approved", "rejected"}
\* Every use on main points to a published or deprecated offer, or to an open request.
NoDanglingUse == \A c \in Consumers : uses[c] = "offer" => offer \in {"published", "deprecated"}
\* No consumer silently reads a version it never checked.
NoSilentBreak == \A c \in Consumers : uses[c] = "offer" => pin[c] = version
\* A caller never invents the target's interface.
CallerNeverPublishes == publisher # "caller"
\* A rejected request leaves no use waiting on it.
RejectedLeavesNoUse == request = "rejected" => \A c \in Consumers : uses[c] # "request"
\* An open request is on a person's card by the time it has waited MaxWait steps.
WaitBounded == (request = "requested" /\ wait > MaxWait) => escalated
====
