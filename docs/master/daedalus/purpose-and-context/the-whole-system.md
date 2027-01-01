# Daedalus as a whole: its problems, its machines, its parts and its team

Up: [Purpose and context](./README.md)

Gap table: covered by [the view's table](README.md#gap-table).

Essence's seven main things ask questions about a system that no view of Daedalus answered in one place ([EE-798](../../../decisions/EE-798.json)). This page answers them ([EE-799](../../../decisions/EE-799.json)). [`seven.json`](../seven.json) points here.

## The problems it solves, and their root causes

| Problem | Root cause | What answers it |
|---|---|---|
| Code was built ahead of its design. | Nothing stopped a change whose design was not on main. | The preflight, a required check ([EE-339](../../../decisions/EE-339.json)), and since then the gate at every commit ([EE-787](../../../decisions/EE-787.json)). |
| A broken check passed everything, and nobody knew. | No check was run against an input it had to refuse. | The corpus of known-good and known-bad cases, and the health run ([EE-359](../../../decisions/EE-359.json)). |
| Threads followed one half of the method and skipped the other. | The startup text named only pstack, and the checks read only `docs/master/`. | Daedalus is loaded as skills at the start of every task, and `check-design` reads a draft wherever it sits ([EE-527](../../../decisions/EE-527.json)). |
| Pull requests failed after they were opened: 8 of 49 passed the first time on 2026-12-21. | A rule ran later than it could have. | Each rule has a station, the earliest place that must run it ([EE-505](../../../decisions/EE-505.json)). |
| No command started from an install in another repository. | Node does not run TypeScript under `node_modules`, and the kit read its lists from Naive's folders. | A compiled package, and a folder of its own for each repository's lists ([EE-790](../../../decisions/EE-790.json)). |

## The machines it runs on

Its tests run on GitHub's hosted Linux machines, `ubuntu-latest`. It needs Node 22.19 or later and git. The models need Java, for TLC. No workflow runs it on macOS or Windows, so nothing shows that it works there.

## What is bought, built and reused

- **Bought:** nothing it runs on.
- **Reused:** Effect for programs, XState for the machine, TypeScript, TLC for models, Ajv and node-sarif-builder for findings, git, and pstack for how to work. The [stack register](../../../../packages/daedalus/scripts/stack-register.json) holds each package, language and program among them with its version. It holds neither git nor pstack: each computer brings its own.
- **Built:** the rules and their registry, the gates, the claims, the build records and the states worked out from them.

A new build says what was looked at before writing our own ([EE-742](../../../decisions/EE-742.json)).

## The team

- **Who is on it.** Torian, and agents in three harnesses: Claude Code threads, Cursor and Hermes. [`BUILDERS.md`](../../../../packages/daedalus/BUILDERS.md) gives the lanes of the last two.
- **Its size.** One person, and as many agents as hold a claim. An agent holds three builds at most.
- **The competencies it needs.** The six of Essence 1.2, clause 8.1.6, each at the third level or above:

| Competency | Where the work needs it |
|---|---|
| Stakeholder Representation | saying what a repository, a business or an agent needs from Daedalus |
| Analysis | turning a need into a view, a decision and the cases of a build |
| Development | filling a build's skeleton as Effect programs |
| Testing | the failing test first, the known-bad case, and the reading of another agent's change |
| Leadership | choosing what comes next, and when to stop |
| Management | the claims, the waiting line and the merge order |

## What only a person could answer

On 2026-12-31 at 20:33Z Torian took the agents' recommendation on three points (`cmsg_01TRojivaFzywKqAKrsycdv8F8WrkMU7dSyvUYz1tG4yBQ`):

- **Who speaks for the groups Daedalus serves.** Torian speaks for all four groups for now: the owner, our own repositories, software-building businesses on the Naive platform, and the agents. Torian says what each group needs from Daedalus and whether the result is good enough.
- **The way of working.** It is agreed as a whole: pstack for how to work, Daedalus's rules for what a finished design holds, and the decision log.
- **The tools.** The tools in use and the three free scanners are enough. Anything that costs money goes to Torian first.
