---- MODULE Channels ----
\* Section 14: one conversation across a channel switch, requests, links and grades.
\* Inbound activities (fixed): a1 = P1 on email with a request,
\* a2 = P1 on slack (same topic), a3 = P2 on email (similar words, other party).
\* The judge may be wrong: it can call any pair "same".
EXTENDS Naturals, FiniteSets
CONSTANTS CrossPartyAuto,   \* bug: auto-join across parties
          JoinByThreadOnly, \* bug: no cross-channel join, only thread headers
          AnswerAnyReply,   \* bug: any outbound answers the request
          GradeByRelay,     \* bug: a second relay upgrades the grade in place
          MoveOneActivity,  \* bug: a join moves one activity, not the whole conversation
          AllowPersonJoin   \* FALSE only for the reachability configs

Acts == {"a1","a2","a3"}
Party == [a1 |-> "P1", a2 |-> "P1", a3 |-> "P2"]
Chan  == [a1 |-> "email", a2 |-> "slack", a3 |-> "email"]
Convs == {1,2,3}

VARIABLES arrived, conv, req, out, grade, fetched, personJoined
vars == <<arrived, conv, req, out, grade, fetched, personJoined>>

Init == /\ arrived = {} /\ conv = [a \in Acts |-> 0]
        /\ req = "none" /\ out = {} /\ grade = "relayed" /\ fetched = FALSE
        /\ personJoined = {}

Fresh == CHOOSE c \in Convs : \A a \in Acts : conv[a] # c

\* An activity arrives; the judge (nondeterministic) may call it the same as an existing conversation c.
Arrive(a) ==
  /\ a \notin arrived /\ (a = "a2" => "a1" \in arrived)
  /\ arrived' = arrived \cup {a}
  /\ \/ \* judge says "same" as conversation of b (b already arrived), sure
        \E b \in arrived :
          LET sameParty == Party[a] = Party[b]
              sameChan  == Chan[a] = Chan[b]
              auto == IF JoinByThreadOnly THEN FALSE
                      ELSE sameParty \/ CrossPartyAuto
          IN conv' = [conv EXCEPT ![a] = IF auto THEN conv[b] ELSE Fresh]
     \/ conv' = [conv EXCEPT ![a] = Fresh]          \* judge says different
  /\ req' = IF a = "a1" THEN "open" ELSE req
  /\ UNCHANGED <<out, grade, fetched, personJoined>>

\* A person joins two conversations of different parties (their act, allowed).
PersonJoin(a, b) ==
  /\ AllowPersonJoin
  /\ {a,b} \subseteq arrived /\ Party[a] # Party[b] /\ conv[a] # conv[b]
  /\ LET from == conv[a]  to == conv[b] IN
     IF MoveOneActivity
     THEN /\ conv' = [conv EXCEPT ![a] = to] /\ UNCHANGED out
     ELSE \* the fix: merge the whole conversation, replies included
          /\ conv' = [x \in Acts |-> IF conv[x] = from THEN to ELSE conv[x]]
          /\ out' = IF from \in out THEN (out \ {from}) \cup {to} ELSE out
  /\ personJoined' = personJoined \cup {conv[b]}
  /\ UNCHANGED <<arrived, req, grade, fetched>>

\* We reply in a conversation (on its leg).
Reply(c) ==
  /\ \E a \in arrived : conv[a] = c
  /\ out' = out \cup {c}
  /\ req' = IF req = "open" /\ (AnswerAnyReply \/ c = conv["a1"]) THEN "answered" ELSE req
  /\ UNCHANGED <<arrived, conv, grade, fetched, personJoined>>

\* Grades of what a1 said: a harness relays again, or Naive fetches the original.
Relay == /\ "a1" \in arrived /\ grade' = IF GradeByRelay THEN "original" ELSE grade
         /\ UNCHANGED <<arrived, conv, req, out, fetched, personJoined>>
Fetch == /\ "a1" \in arrived /\ fetched' = TRUE /\ grade' = "original"
         /\ UNCHANGED <<arrived, conv, req, out, personJoined>>

Next == \/ \E a \in Acts : Arrive(a)
        \/ \E a, b \in Acts : PersonJoin(a, b)
        \/ \E c \in Convs : Reply(c)
        \/ Relay \/ Fetch
Spec == Init /\ [][Next]_vars

\* A conversation mixes parties only by a person's join.
NoAutoCrossParty == \A a, b \in arrived :
  (conv[a] = conv[b] /\ Party[a] # Party[b]) => conv[a] \in personJoined
\* After the switch the same party stays in one thread when the judge is sure:
\* a2 lands in a1's conversation or in a fresh one only because the judge said different.
\* Checked as: with thread-only joining, a2 can never reach a1's conversation.
CanStayOneThread == TRUE
\* A request is answered only by our reply in its own conversation.
AnsweredInItsConversation == req = "answered" => conv["a1"] \in out
\* Only a fetched original counts as original.
OriginalOnlyIfFetched == grade = "original" => fetched

\* Reachability witness (negated): TLC finds a state where a1 and a2 share a conversation.
NeverOneThread == ~({"a1","a2"} \subseteq arrived /\ conv["a1"] = conv["a2"])
====
