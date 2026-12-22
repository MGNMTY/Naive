---- MODULE ElementRealization ----
\* One 15288 process E and two views. A view's interface file claims it realizes E (Shape = "view"), or the
\* standard's index holds a list of homes for E (Shape = "index"). The process node's state is derived on every read.
\* The coverage check must fail exactly when the process is neither carried out nor set aside nor a listed gap.
EXTENDS Naturals
CONSTANTS Shape, RuleBoth
Views == {"v1", "v2"}
VARIABLES live, claims, homes, built, tailored, listed
vars == <<live, claims, homes, built, tailored, listed>>

Init == live = Views /\ claims = {} /\ homes = {} /\ built = {} /\ tailored = FALSE /\ listed = TRUE

\* A view's change ships its claim with it (view); with the index someone must also edit the index, and may forget.
Claim(v)   == v \in live /\ v \notin claims /\ claims' = claims \cup {v}
              /\ (homes' = homes \cup {v} \/ homes' = homes) /\ UNCHANGED <<live, built, tailored, listed>>
Unclaim(v) == v \in claims /\ claims' = claims \ {v}
              /\ (homes' = homes \ {v} \/ homes' = homes) /\ UNCHANGED <<live, built, tailored, listed>>
\* Deleting a view deletes its interface file and so its claim; the index does not follow.
Delete(v)  == v \in live /\ live' = live \ {v} /\ claims' = claims \ {v} /\ built' = built \ {v}
              /\ UNCHANGED <<homes, tailored, listed>>
Build(v)   == v \in live /\ built' = built \cup {v} /\ UNCHANGED <<live, claims, homes, tailored, listed>>
\* A person sets the process aside with a reason, or takes the reason back.
Tailor     == tailored' = ~tailored /\ UNCHANGED <<live, claims, homes, built, listed>>
\* The gap list may only shrink.
Unlist     == listed /\ listed' = FALSE /\ UNCHANGED <<live, claims, homes, built, tailored>>

Next == Tailor \/ Unlist \/ \E v \in Views : Claim(v) \/ Unclaim(v) \/ Delete(v) \/ Build(v)
Spec == Init /\ [][Next]_vars

\* The truth: which live views carry E out.
Realizers == claims \cap live
State == IF tailored THEN "tailored"
         ELSE IF Realizers = {} THEN "unrealized"
         ELSE IF Realizers \cap built # {} THEN "built" ELSE "realized"

\* What the check reads: the views' claims (view) or the index's homes (index).
Seen == IF Shape = "view" THEN claims ELSE homes
CheckFails == (RuleBoth /\ tailored /\ Seen # {})               \* R2: set aside and realized at once (the rule realizes-bothrule.cfg drops)
           \/ (~tailored /\ Seen = {} /\ ~listed)              \* R3: unrealized and not a listed gap

\* The check passes only when the derived state is sound.
Sound == (tailored => Realizers = {}) /\ (State = "unrealized" => listed)
Truthful == ~CheckFails => Sound
====
