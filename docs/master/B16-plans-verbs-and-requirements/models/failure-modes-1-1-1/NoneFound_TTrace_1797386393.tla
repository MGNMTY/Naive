---- MODULE NoneFound_TTrace_1797386393 ----
EXTENDS NoneFound_TEConstants, Sequences, TLCExt, Toolbox, Naturals, TLC, NoneFound

_expression ==
    LET NoneFound_TEExpression == INSTANCE NoneFound_TEExpression
    IN NoneFound_TEExpression!expression
----

_trace ==
    LET NoneFound_TETrace == INSTANCE NoneFound_TETrace
    IN NoneFound_TETrace!trace
----

_prop ==
    ~(([]<>(
            market = ("none")
            /\
            act = ("unmet")
            /\
            comps = (0)
            /\
            grade = ("full")
            /\
            finding = ("approved")
    ))/\([]<>(
            market = ("none")
            /\
            act = ("open")
            /\
            comps = (0)
            /\
            grade = ("full")
            /\
            finding = ("absent")
    )))
----

_init ==
    /\ grade = _TETrace[1].grade
    /\ finding = _TETrace[1].finding
    /\ market = _TETrace[1].market
    /\ act = _TETrace[1].act
    /\ comps = _TETrace[1].comps
----

_next ==
    /\ \E i,j \in DOMAIN _TETrace:
        /\ \/ /\ j = i + 1
              /\ i = TLCGet("level")
           \/ /\ i = _TTraceLassoEnd
              /\ j = _TTraceLassoStart
        /\ grade  = _TETrace[i].grade
        /\ grade' = _TETrace[j].grade
        /\ finding  = _TETrace[i].finding
        /\ finding' = _TETrace[j].finding
        /\ market  = _TETrace[i].market
        /\ market' = _TETrace[j].market
        /\ act  = _TETrace[i].act
        /\ act' = _TETrace[j].act
        /\ comps  = _TETrace[i].comps
        /\ comps' = _TETrace[j].comps

\* Uncomment the ASSUME below to write the states of the error trace
\* to the given file in Json format. Note that you can pass any tuple
\* to `JsonSerialize`. For example, a sub-sequence of _TETrace.
    \* ASSUME
    \*     LET J == INSTANCE Json
    \*         IN J!JsonSerialize("NoneFound_TTrace_1797386393.json", _TETrace)


_view ==
    <<grade, finding, market, act, comps, IF TLCGet("level") = _TTraceLassoEnd + 1 THEN _TTraceLassoStart ELSE TLCGet("level")>>
=============================================================================

 Note that you can extract this module `NoneFound_TEExpression`
  to a dedicated file to reuse `expression` (the module in the 
  dedicated `NoneFound_TEExpression.tla` file takes precedence 
  over the module `NoneFound_TEExpression` below).

---- MODULE NoneFound_TEExpression ----
EXTENDS NoneFound_TEConstants, Sequences, TLCExt, Toolbox, Naturals, TLC, NoneFound

expression == 
    [
        \* To hide variables of the `NoneFound` spec from the error trace,
        \* remove the variables below.  The trace will be written in the order
        \* of the fields of this record.
        grade |-> grade
        ,finding |-> finding
        ,market |-> market
        ,act |-> act
        ,comps |-> comps
        
        \* Put additional constant-, state-, and action-level expressions here:
        \* ,_stateNumber |-> _TEPosition
        \* ,_gradeUnchanged |-> grade = grade'
        
        \* Format the `grade` variable as Json value.
        \* ,_gradeJson |->
        \*     LET J == INSTANCE Json
        \*     IN J!ToJson(grade)
        
        \* Lastly, you may build expressions over arbitrary sets of states by
        \* leveraging the _TETrace operator.  For example, this is how to
        \* count the number of times a spec variable changed up to the current
        \* state in the trace.
        \* ,_gradeModCount |->
        \*     LET F[s \in DOMAIN _TETrace] ==
        \*         IF s = 1 THEN 0
        \*         ELSE IF _TETrace[s].grade # _TETrace[s-1].grade
        \*             THEN 1 + F[s-1] ELSE F[s-1]
        \*     IN F[_TEPosition - 1]
    ]

=============================================================================



Parsing and semantic processing can take forever if the trace below is long.
 In this case, it is advised to uncomment the module below to deserialize the
 trace from a generated binary file.

\*
\*---- MODULE NoneFound_TETrace ----
\*EXTENDS NoneFound_TEConstants, IOUtils, TLC, NoneFound
\*
\*trace == IODeserialize("NoneFound_TTrace_1797386393.bin", TRUE)
\*
\*=============================================================================
\*

---- MODULE NoneFound_TETrace ----
EXTENDS NoneFound_TEConstants, TLC, NoneFound

trace == 
    <<
    ([market |-> "none",act |-> "open",comps |-> 0,grade |-> "full",finding |-> "absent"]),
    ([market |-> "none",act |-> "open",comps |-> 0,grade |-> "full",finding |-> "drafted"]),
    ([market |-> "none",act |-> "open",comps |-> 0,grade |-> "full",finding |-> "approved"]),
    ([market |-> "none",act |-> "unmet",comps |-> 0,grade |-> "full",finding |-> "approved"])
    >>
----


=============================================================================

---- MODULE NoneFound_TEConstants ----
EXTENDS NoneFound

CONSTANTS _TTraceLassoStart, _TTraceLassoEnd

=============================================================================

---- CONFIG NoneFound_TTrace_1797386393 ----
CONSTANTS
    NoneBranch = FALSE
    PersonGate = TRUE
_TTraceLassoStart = 1
_TTraceLassoEnd = 4

PROPERTY
    _prop

CHECK_DEADLOCK
    \* CHECK_DEADLOCK off because of PROPERTY or INVARIANT above.
    FALSE

INIT
    _init

NEXT
    _next

VIEW
    _view

CONSTANT
    _TETrace <- _trace

ALIAS
    _expression
=============================================================================
\* Generated on Wed Dec 16 01:59:54 UTC 2026