---- MODULE LastRelease ----
\* One rule of the build kit, changed while the kit itself judges the change (EE-797). The last release judges it too.
\* main's rule may be strict or loose. A loosening is meant, with a decision in force, or it is a mistake.
EXTENDS Naturals
CONSTANTS RELEASE, LIST, EMPTIES, MAX
VARIABLES rule, released, pin, change, named, landed, silent, releases
vars == <<rule, released, pin, change, named, landed, silent, releases>>

Init == /\ rule = "strict" /\ released = "strict" /\ pin = "strict"
        /\ change = "none" /\ named = FALSE /\ landed = 0 /\ silent = FALSE /\ releases = 0

\* A builder loosens the rule, on purpose or by mistake. The changed rule passes itself.
Loosen == /\ change = "none" /\ rule = "strict" /\ landed < MAX
          /\ change' \in {"meant", "mistake"} /\ UNCHANGED <<rule, released, pin, named, landed, silent, releases>>
\* The builder names the rule with the decision that changed it. A mistake has no decision to name, and a line nobody needs is refused.
Name == /\ LIST /\ change = "meant" /\ ~named /\ (EMPTIES => pin = "strict") /\ named' = TRUE
        /\ UNCHANGED <<rule, released, pin, change, landed, silent, releases>>
\* The change lands when the release that is pinned passes it, or when its refusal is named.
Passes == ~RELEASE \/ pin = "loose" \/ named
Land == /\ change # "none" /\ Passes
        /\ silent' = (silent \/ (change = "mistake" /\ pin = "strict")) /\ rule' = "loose" /\ change' = "none" /\ landed' = landed + 1
        /\ UNCHANGED <<released, pin, named, releases>>
\* The refusal is read and the mistake is taken back.
TakeBack == change = "mistake" /\ change' = "none" /\ UNCHANGED <<rule, released, pin, named, landed, silent, releases>>
\* A later change makes the rule strict again.
Tighten == /\ change = "none" /\ rule = "loose" /\ landed < MAX /\ rule' = "strict" /\ landed' = landed + 1
           /\ named' = (named /\ pin = "strict" /\ ~EMPTIES)
           /\ UNCHANGED <<released, pin, change, silent, releases>>
\* A release takes main's rule.
Release == change = "none" /\ releases < 2 /\ releases' = releases + 1 /\ released' = rule /\ UNCHANGED <<rule, pin, change, named, landed, silent>>
\* The pin moves to it. The list has to be empty then, because its lines were for the release before.
Upgrade == /\ change = "none" /\ pin # released /\ pin' = released /\ named' = (named /\ ~EMPTIES)
           /\ UNCHANGED <<rule, released, change, landed, silent, releases>>

Done == change = "none" /\ UNCHANGED vars
Next == Loosen \/ Name \/ Land \/ TakeBack \/ Tighten \/ Release \/ Upgrade \/ Done

\* Rules. A rule that became strict after the pinned release is guarded only from the next release on.
NoSilentLoosening == ~silent
AnAgreedChangeLands == change = "meant" => (LIST \/ Passes)
NamedOnlyWhileRefused == named => (pin = "strict" /\ (change = "meant" \/ rule = "loose"))
Spec == Init /\ [][Next]_vars
====
