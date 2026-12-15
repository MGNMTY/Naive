---------------------------- MODULE Operators ----------------------------
(* The operator layer of one business, at the door.
   A business starts with one operator: the founder F, holding the level 0
   accountable role (CEO). Every decision whose role no person holds goes to F.
   An operator is added only when a detector finds a need (decision load, a
   separation conflict, a task kind that needs a worker, or a projection):
   code proposes, a person appoints.
   P is a person who may come to hold CFO. W is a digital worker that may hold
   CFO by delegation from P (P is its sponsor).
   The CFO role configuration has a ceiling of limits, ceil. Each holding's
   limits lim[h] may only narrow it.
   The CFO template is versioned on the Naive platform; a holding pins the
   version it was appointed under.
   Mode picks the design or one of five rejected alternatives. *)
EXTENDS FiniteSets

CONSTANT Mode, Amt
Holders == {"P", "W"}
Persons == {"F", "P"}
Live    == {"held", "suspended"}

VARIABLES hs, lim, ceil, need, tv, loaded, pin,
          dec, decRole, cached, decidedBy, authOK, decOK
hold == <<hs, lim, pin>>
plat == <<tv, loaded>>
dcs  == <<dec, decRole, cached, decidedBy, decOK>>
vars == <<hs, lim, ceil, need, tv, loaded, pin, dec, decRole, cached, decidedBy, authOK, decOK>>

Init ==
  /\ hs = [h \in Holders |-> "none"] /\ lim = [h \in Holders |-> {}]
  /\ pin = [h \in Holders |-> 0]
  /\ ceil = Amt /\ need = FALSE /\ tv = 1 /\ loaded = {1}
  /\ dec = "none" /\ decRole = "CEO" /\ cached = "none" /\ decidedBy = "none"
  /\ authOK = TRUE /\ decOK = TRUE

\* What is true at the moment of an act, whatever the door read.
TruePay(h, a) ==
  /\ hs[h] = "held" /\ a \in lim[h] /\ a \in ceil
  /\ (h = "W" => (hs["P"] = "held" /\ a \in lim["P"]))
TrueDecide(h) ==
  \/ (decRole = "CEO" /\ h = "F")
  \/ (decRole = "CFO" /\ h = "P" /\ hs["P"] = "held")

\* --- adding an operator: a detector finds a need, code proposes, a person appoints
Detect   == ~need /\ hs["P"] = "none" /\ need' = TRUE
            /\ UNCHANGED <<hold, ceil, plat, dcs, authOK>>
ProposeP == hs["P"] = "none" /\ need
            /\ hs' = [hs EXCEPT !["P"] = "proposed"] /\ need' = FALSE
            /\ UNCHANGED <<lim, pin, ceil, plat, dcs, authOK>>
AppointP(L) == hs["P"] = "proposed" /\ L # {} /\ L \subseteq ceil
            /\ hs' = [hs EXCEPT !["P"] = "held"] /\ lim' = [lim EXCEPT !["P"] = L]
            /\ pin' = [pin EXCEPT !["P"] = tv]
            /\ UNCHANGED <<ceil, need, plat, dcs, authOK>>
Delegate(L) == hs["W"] \in {"none", "ended"} /\ hs["P"] = "held"
            /\ L # {} /\ L \subseteq lim["P"]
            /\ hs' = [hs EXCEPT !["W"] = "held"] /\ lim' = [lim EXCEPT !["W"] = L]
            /\ pin' = [pin EXCEPT !["W"] = pin["P"]]
            /\ UNCHANGED <<ceil, need, plat, dcs, authOK>>

\* Suspending or ending the sponsor carries to its delegates in the same act.
Carry(new) == (IF Mode = "noCascade" \/ hs["W"] \notin Live THEN hs["W"]
               ELSE IF new = "ended" THEN "ended" ELSE "suspended")
SetHs(x) == hs' = x /\ UNCHANGED <<lim, pin, ceil, need, plat, dcs, authOK>>
SuspendP == hs["P"] = "held"
            /\ SetHs([hs EXCEPT !["P"] = "suspended", !["W"] = Carry("suspended")])
EndP     == hs["P"] \in Live
            /\ SetHs([hs EXCEPT !["P"] = "ended", !["W"] = Carry("ended")])
ResumeP  == hs["P"] = "suspended" /\ SetHs([hs EXCEPT !["P"] = "held"])
SuspendW == hs["W"] = "held" /\ SetHs([hs EXCEPT !["W"] = "suspended"])
ResumeW  == hs["W"] = "suspended" /\ hs["P"] = "held" /\ SetHs([hs EXCEPT !["W"] = "held"])
EndW     == hs["W"] \in Live /\ SetHs([hs EXCEPT !["W"] = "ended"])

\* --- the role configuration narrows; holdings narrow with it --------------
Tighten(c) == c # {} /\ c \subseteq ceil /\ c # ceil /\ ceil' = c
            /\ lim' = (IF Mode = "noNarrow" THEN lim ELSE [h \in Holders |-> lim[h] \cap c])
            /\ UNCHANGED <<hs, pin, need, plat, dcs, authOK>>

\* --- the template changes on the Naive platform -----------------------------
Publish  == tv = 1 /\ tv' = 2 /\ loaded' = loaded \cup {2}
            /\ UNCHANGED <<hold, ceil, need, dcs, authOK>>
Adopt(h) == hs[h] = "held" /\ pin[h] # tv /\ (h = "W" => pin["P"] = tv)
            /\ pin' = [pin EXCEPT ![h] = tv]
            /\ UNCHANGED <<hs, lim, ceil, need, plat, dcs, authOK>>
Retire(v) == v \in loaded /\ v # tv
            /\ (Mode = "noPinGuard" \/ \A h \in Holders : hs[h] \in Live => pin[h] # v)
            /\ loaded' = loaded \ {v}
            /\ UNCHANGED <<hold, ceil, need, tv, dcs, authOK>>

\* --- acts at the door: it reads only the actor's own holding ----------------
DoorPay(h, a) == hs[h] = "held" /\ a \in lim[h]
Pay(h, a)    == DoorPay(h, a) /\ authOK' = (authOK /\ TruePay(h, a))
                /\ UNCHANGED <<hold, ceil, need, plat, dcs>>
Refuse(h, a) == ~DoorPay(h, a) /\ UNCHANGED vars

\* --- a decision is addressed to the CFO role --------------------------------
\* With no person holding CFO, it goes straight to the CEO.
Raise == dec = "none" /\ dec' = "open"
         /\ decRole' = (IF hs["P"] = "held" THEN "CFO" ELSE "CEO")
         /\ cached' = (IF hs["P"] = "held" THEN "P" ELSE "none")
         /\ UNCHANGED <<hold, ceil, need, plat, decidedBy, authOK, decOK>>
\* The CFO is suspended or ended, or never answers by the deadline: it climbs.
Climb == dec = "open" /\ decRole = "CFO" /\ Mode # "cachedRoute" /\ decRole' = "CEO"
         /\ UNCHANGED <<hold, ceil, need, plat, dec, cached, decidedBy, authOK, decOK>>

DoorDecide(h) ==
  CASE Mode = "cachedRoute" -> (decRole = "CFO" /\ h = cached) \/ (decRole = "CEO" /\ h = "F")
    [] Mode = "roleOnly"    -> (decRole = "CFO" /\ h \in Holders /\ hs[h] = "held") \/ (decRole = "CEO" /\ h = "F")
    [] OTHER                -> (decRole = "CFO" /\ h = "P" /\ hs["P"] = "held") \/ (decRole = "CEO" /\ h = "F")
Decide(h) == dec = "open" /\ DoorDecide(h)
         /\ dec' = "decided" /\ decidedBy' = h /\ decOK' = (decOK /\ TrueDecide(h))
         /\ UNCHANGED <<hold, ceil, need, plat, decRole, cached, authOK>>

Next ==
  \/ Detect \/ ProposeP \/ (\E L \in SUBSET Amt : AppointP(L) \/ Delegate(L))
  \/ SuspendP \/ EndP \/ ResumeP \/ SuspendW \/ ResumeW \/ EndW
  \/ (\E c \in SUBSET Amt : Tighten(c))
  \/ Publish \/ (\E h \in Holders : Adopt(h)) \/ (\E v \in {1, 2} : Retire(v))
  \/ (\E h \in Holders, a \in Amt : Pay(h, a) \/ Refuse(h, a))
  \/ Raise \/ Climb \/ (\E h \in {"F", "P", "W"} : Decide(h))

Spec == Init /\ [][Next]_vars

\* --- rules ---------------------------------------------------------------
Authorized        == authOK
DecidedByHolder   == decOK
PersonDecides     == dec = "decided" => decidedBy \in Persons
HoldingWithinRole == \A h \in Holders : hs[h] = "held" => lim[h] \subseteq ceil
DelegationCovered == hs["W"] = "held" => (hs["P"] = "held" /\ lim["W"] \subseteq lim["P"])
PinnedLoaded      == \A h \in Holders : hs[h] \in Live => pin[h] \in loaded
=============================================================================
