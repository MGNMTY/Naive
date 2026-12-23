---- MODULE HeldChain ----
\* One activity of a run whose main record is gated. Its tasks fill the record in Parts steps, one part each, another task
\* writes a record that is not gated from what the first one says, then a person answers for the main record and the exit
\* check runs. The door holds every write of the main record as a draft. Another run holds a draft of its own beside it.
\*
\* Sees     TRUE: a task sees the drafts its own run wrote. FALSE: a draft is seen by nobody but the person asked.
\* Waits    TRUE: a record built on a held draft is held with it. FALSE: it goes live, because its own type is not gated.
\* Follows  TRUE: a no takes back what was built on the draft. FALSE: only the draft itself ends.
\* Own      TRUE: of the drafts, a task sees only its own run's. FALSE: it sees whatever waits.
\* Keeps    TRUE: a no leaves the draft waiting, turned down, for the task that rewrites it. FALSE: a no ends the draft.
\* Rewrites TRUE: a draft that was turned down is asked about only once it is rewritten. FALSE: it is asked about as it stands.
\* LiveOnly TRUE: the exit check counts live records only. FALSE: it counts a held one too.
EXTENDS Naturals
CONSTANTS Sees, Waits, Follows, Own, LiveOnly, Keeps, Rewrites, Parts, MaxNo
VARIABLES held, live, built, base, asks, nos, sawOther, turned, st
vars == <<held, live, built, base, asks, nos, sawOther, turned, st>>
\* held: the parts in the main record's draft, 0 when there is none.  live: the parts that are live.
\* built: the other record: none, held or live.  base: what it was built on: none, draft, accepted, refused or live.
\* asks: the questions put in this activity since the last no.  nos: how often the person said no.
\* sawOther: a task saw the other run's draft.  turned: the draft that waits is one the person said no to.  st: work, ask, check, met or ended.
Init == /\ held = 0 /\ live = 0 /\ built = "none" /\ base = "none" /\ asks = 0 /\ nos = 0 /\ sawOther = FALSE /\ turned = FALSE /\ st = "work"
\* what a task has before it: the draft as far as it is filled when it may see it, else the live record
Seen == IF Sees /\ held > 0 THEN held ELSE live
Looks == sawOther' = (sawOther \/ ~Own)
CanFill == Seen < Parts /\ (Sees \/ held = 0)
CanBuild == built = "none" /\ Seen > 0
Fill == /\ st = "work" /\ CanFill /\ held' = Seen + 1 /\ Looks /\ UNCHANGED <<live, built, base, asks, nos, turned, st>>
Build == /\ st = "work" /\ CanBuild /\ Looks
         /\ LET onDraft == Sees /\ held > 0 IN
              /\ base' = (IF onDraft THEN "draft" ELSE "live")
              /\ built' = (IF onDraft /\ Waits THEN "held" ELSE "live")
         /\ UNCHANGED <<held, live, asks, nos, turned, st>>
\* the task that writes the draft again by the person's words
Rewrite == /\ st = "work" /\ turned /\ Rewrites /\ turned' = FALSE /\ UNCHANGED <<held, live, built, base, asks, nos, sawOther, st>>
TasksDone == ~CanFill /\ ~CanBuild /\ (turned => ~Rewrites)
Passes == IF LiveOnly THEN live = Parts /\ built = "live" ELSE Seen = Parts /\ built # "none"
\* the person's task comes after the others, and asks only while something waits. With LiveOnly FALSE the check passes on
\* the draft, so nobody is asked at all
Ask == /\ st = "work" /\ TasksDone /\ held > 0 /\ LiveOnly /\ st' = "ask" /\ asks' = asks + 1 /\ UNCHANGED <<held, live, built, base, nos, sawOther, turned>>
Skip == /\ st = "work" /\ TasksDone /\ (held = 0 \/ ~LiveOnly) /\ st' = "check" /\ UNCHANGED <<held, live, built, base, asks, nos, sawOther, turned>>
Yes == /\ st = "ask" /\ live' = held /\ held' = 0 /\ st' = "check"
       /\ base' = (IF base = "draft" THEN "accepted" ELSE base)
       /\ UNCHANGED <<built, asks, nos, sawOther, turned>>
No == /\ st = "ask" /\ nos < MaxNo /\ nos' = nos + 1 /\ asks' = 0 /\ st' = "check"
      /\ IF Keeps THEN turned' = TRUE /\ UNCHANGED <<held, built, base>>
         ELSE /\ held' = 0 /\ UNCHANGED turned
              /\ IF base = "draft"
                   THEN IF Follows THEN built' = "none" /\ base' = "none" ELSE base' = "refused" /\ UNCHANGED built
                   ELSE UNCHANGED <<built, base>>
      /\ UNCHANGED <<live, sawOther>>
\* what waited only for the draft goes live once the draft has
Release == /\ built = "held" /\ base = "accepted" /\ built' = "live" /\ UNCHANGED <<held, live, base, asks, nos, sawOther, turned, st>>
Settled == ~(built = "held" /\ base = "accepted")
Exit == /\ st = "check" /\ Settled /\ st' = (IF Passes THEN "met" ELSE "work") /\ UNCHANGED <<held, live, built, base, asks, nos, sawOther, turned>>
Over == st = "met" /\ UNCHANGED vars
Next == Fill \/ Build \/ Rewrite \/ Ask \/ Skip \/ Yes \/ No \/ Release \/ Exit \/ Over
Spec == Init /\ [][Next]_vars /\ WF_vars(Next)

\* a record built on a held draft is live only once a person accepted that draft
NothingLiveBeforeItsBase == built = "live" => base \in {"accepted", "live"}
\* nothing stands on a draft a person said no to
NoTakesBack == base = "refused" => built = "none"
\* the person is asked once for the activity, and once more only after a no
AskedOncePerActivity == asks <= 1
\* no task sees a draft another run wrote
OthersDraftsUnseen == ~sawOther
\* an activity is met by what is live, never by a draft
MetOnlyOnLive == st = "met" => held = 0 /\ built # "held"
\* what a person said no to is never what goes live
NothingTurnedDownLive == live > 0 => ~turned
\* the activity is met in the end
Finishes == <>(st = "met")
====
