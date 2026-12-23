---- MODULE AccountAccess ----
\* One person with one account on the Naive platform (rows in D1) and one business they belong to (its own timeline).
\* The business may remove them, they may sign out or erase the account, and D1 can be put back once to an earlier point.
EXTENDS Naturals
CONSTANTS BOXDECIDES,   \* the business's door reads its own person pointer and session key, never a row in D1
          SEALED,       \* the email address is encrypted under the account's own key, kept where nothing can be put back
          DROPSESSIONS, \* after a restore every account session is deleted before sign-in serves again
          SWEEP         \* after a restore every account whose key is gone is deleted before sign-in serves again
VARIABLES pointer, sessionKey, d1, past, addressKey, ended, erased, serving, restored, actedAfterRemoval
vars == <<pointer, sessionKey, d1, past, addressKey, ended, erased, serving, restored, actedAfterRemoval>>
\* What D1 holds: the account's row, its open session, and the row that lists the business for it.
Init == /\ pointer = "joined" /\ sessionKey = "none" /\ d1 = [account |-> TRUE, session |-> "none", listed |-> TRUE]
        /\ past = {} /\ addressKey = TRUE /\ ended = FALSE /\ erased = FALSE /\ serving = TRUE /\ restored = FALSE
        /\ actedAfterRemoval = FALSE
Write(new) == d1' = new /\ past' = past \cup {d1}
SignIn == /\ serving /\ d1.account /\ d1.session = "none" /\ ~ended /\ Write([d1 EXCEPT !.session = "open"])
          /\ UNCHANGED <<pointer, sessionKey, addressKey, ended, erased, serving, restored, actedAfterRemoval>>
\* The person's passkey approves a session key, and the business's door opens it on its own timeline.
OpenBusiness == /\ serving /\ d1.session = "open" /\ pointer = "joined" /\ sessionKey = "none" /\ sessionKey' = "live"
                /\ UNCHANGED <<pointer, d1, past, addressKey, ended, erased, serving, restored, actedAfterRemoval>>
\* A read or an act in the business.
Act == /\ IF BOXDECIDES THEN pointer = "joined" /\ sessionKey = "live" ELSE serving /\ d1.session = "open" /\ d1.listed
       /\ actedAfterRemoval' = (actedAfterRemoval \/ pointer = "removed")
       /\ UNCHANGED <<pointer, sessionKey, d1, past, addressKey, ended, erased, serving, restored>>
Remove == /\ pointer = "joined" /\ pointer' = "removed" /\ sessionKey' = (IF sessionKey = "live" THEN "revoked" ELSE sessionKey)
          /\ UNCHANGED <<d1, past, addressKey, ended, erased, serving, restored, actedAfterRemoval>>
Follow == /\ d1.account /\ d1.listed # (pointer = "joined") /\ Write([d1 EXCEPT !.listed = (pointer = "joined")])
          /\ UNCHANGED <<pointer, sessionKey, addressKey, ended, erased, serving, restored, actedAfterRemoval>>
SignOut == /\ serving /\ d1.session = "open" /\ ended' = TRUE /\ Write([d1 EXCEPT !.session = "none"])
           /\ sessionKey' = (IF sessionKey = "live" THEN "revoked" ELSE sessionKey)
           /\ UNCHANGED <<pointer, addressKey, erased, serving, restored, actedAfterRemoval>>
Erase == /\ serving /\ d1.session = "open" /\ erased' = TRUE /\ ended' = TRUE /\ addressKey' = FALSE
         /\ Write([account |-> FALSE, session |-> "none", listed |-> FALSE])
         /\ UNCHANGED <<pointer, sessionKey, serving, restored, actedAfterRemoval>>
Restore == /\ ~restored /\ restored' = TRUE /\ serving' = FALSE /\ \E old \in past : Write(old)
           /\ UNCHANGED <<pointer, sessionKey, addressKey, ended, erased, actedAfterRemoval>>
CleanUp == /\ ~serving /\ serving' = TRUE
           /\ LET kept == ~SWEEP \/ addressKey IN
              Write([account |-> d1.account /\ kept, listed |-> d1.listed /\ kept,
                     session |-> IF DROPSESSIONS \/ ~kept THEN "none" ELSE d1.session])
           /\ UNCHANGED <<pointer, sessionKey, addressKey, ended, erased, restored, actedAfterRemoval>>
Done == UNCHANGED vars
Next == SignIn \/ OpenBusiness \/ Act \/ Remove \/ Follow \/ SignOut \/ Erase \/ Restore \/ CleanUp \/ Done
Spec == Init /\ [][Next]_vars
\* Once the business removes a person, nothing they send is served there, whatever D1 says.
NothingAfterRemoval == ~actedAfterRemoval
\* A session the person ended never opens again.
EndedStaysEnded == serving /\ ended => d1.session = "none"
\* Once an account is erased, no copy of D1, today's or an earlier one, gives its email address.
ErasedIsUnreadable == erased => \A c \in past \cup {d1} : ~c.account \/ (SEALED /\ ~addressKey)
\* An erased account does not come back.
ErasedStaysGone == serving /\ erased => ~d1.account
====
