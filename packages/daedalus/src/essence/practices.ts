// pstack's playbooks as practices in the shape OMG Essence 1.2 gives one (EE-800): Practice (9.3.2.15), and the Method
// they make up on the standard's kernel (9.3.2.12). The attributes are the standard's: `objective`, `entry`, `result`,
// `measures` and `consistencyRules`. They are described at its first level, Narrative (2.2.2).
//
// `result` is pstack's own sentence of what a playbook hands back, word for word (NOTICE.md has its licence). The rest is
// ours, read from the playbook. `consistencyRules` says where this repository does something else than the playbook.
// The playbook itself is not repeated here: `resource` says where it is (Resource, 9.3.2.17).
//
// Pure: names and words only.
import { state, type Criterion } from "./activities.ts";
import type { KERNEL } from "./the-kernel.ts";

/** The pstack release the practices were read from. */
export const PSTACK = "0.15.51";

export interface Practice {
  readonly name: string;
  readonly objective: string;
  readonly entry: readonly string[];
  /** What it leaves behind, in pstack's words. Empty when its playbook names nothing. */
  readonly result: readonly string[];
  readonly measures: readonly string[];
  readonly consistencyRules: string;
  /** The states of a build's things it helps to reach. Empty for one that builds nothing. */
  readonly reaches: readonly Criterion[];
  /** Where its full text is, from pstack's folder. */
  readonly resource: string;
}
export interface Method { readonly name: string; readonly purpose: string; readonly baseKernel: { readonly name: string; readonly alphas: readonly (typeof KERNEL)[number]["name"][] }; readonly practices: readonly Practice[] }

const R = "Requirement Item", S = "Software System Element", T = "Task", B = "Bug";
const AS_WRITTEN = "None: it is followed as pstack writes it.";
const LANDS = "A pull request lands through the merge queue with auto-merge, after GitHub's required checks and the independent verifier. Nobody merges by hand while the queue takes it.";
const NO_REBASE = "Commits are put in order, and main is brought in by a rebase, before the first push. After it nothing is rebased, and only a build's skeleton branch takes main in with a merge.";
const KEEPS_SKELETON = "A build's branch is never rebased, onto its parent or onto main, because its skeleton commit has to stay in its history. It takes them in with a merge.";
const NO_INTERROGATE = "The adversarial review, interrogate, is never used here.";
const playbook = (file: string): string => `skills/poteto-mode/playbooks/${file}.md`;

export const PRACTICES: readonly Practice[] = [
  { name: "Investigation", objective: "Answer a question about the code with its sources.", entry: ["A question asks for an explanation or a recommendation, and no code change."],
    result: ["the investigation output."], measures: [], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("investigation") },
  { name: "Bug fix", objective: "Repair a fault at its cause, with evidence for each line that ships.", entry: ["Something does what it should not, and it can be made to happen again."],
    result: ["what was broken, root cause, fix, how you verified."], measures: ["the reproduction fails before the repair and passes after it"], consistencyRules: `${NO_INTERROGATE} The failing test comes first only where it is cheap (EE-778).`, reaches: [state(B, "Located"), state(B, "Fixed")], resource: playbook("bug-fix") },
  { name: "Perf issue", objective: "Make one slow thing faster, tied to a measurement.", entry: ["Something is too slow, and a baseline can be measured."],
    result: ["baseline number, post-fix number, delta, artifact path."], measures: ["the baseline and the number after the fix"], consistencyRules: AS_WRITTEN, reaches: [state(R, "Implemented"), state(S, "Developed")], resource: playbook("perf-issue") },
  { name: "Hillclimb", objective: "Move one measurable thing to a target, one kept or reverted change at a time.", entry: ["There is one metric, a target for it, and a harness that can tell better from worse."],
    result: ["the metric and target, baseline to final with the percent delta, iterations run (kept vs reverted), each accepted fix on one line, the `decision.tsv` path, and the best idea you would try next if pushed further."], measures: ["the one metric, past its noise", "the regression gate stays green"], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("hillclimb") },
  { name: "Runtime forensics", objective: "Find the cause in a process that is running.", entry: ["A live process misbehaves and can be instrumented."],
    result: ["the signal captured, the reduced finding, how you proved the mechanism, the source location, artifact paths."], measures: [], consistencyRules: AS_WRITTEN, reaches: [state(B, "Located")], resource: playbook("runtime-forensics") },
  { name: "Trace forensics", objective: "Find the cause in a capture that was already made.", entry: ["A trace, a profile or a heap snapshot is there."],
    result: ["the artifact and format, the reduced finding, the source location, the artifact paths, and whether a paired capture confirmed it."], measures: [], consistencyRules: AS_WRITTEN, reaches: [state(B, "Located")], resource: playbook("trace-forensics") },
  { name: "Feature", objective: "Add behavior whose shape was designed first.", entry: ["Something new is asked for."],
    result: ["what you built, what you chose and why, the throughput checkpoint, open decisions."], measures: [], consistencyRules: `${NO_INTERROGATE} The design, the skeleton and the locked tests follow Daedalus, and before-push.ts checks a change before it goes up. ${NO_REBASE}`, reaches: [state(R, "Implemented"), state(S, "Developed")], resource: playbook("feature") },
  { name: "Refactoring", objective: "Change the structure and leave the behavior as it is.", entry: ["The behavior is held by a test or a snapshot before anything moves."],
    result: ["the structure that changed, the pin you held it against, the equivalence proof, the reader-load delta, what shipped and what got reverted."], measures: ["less for a reader to hold", "the pin stays green"], consistencyRules: NO_REBASE, reaches: [state(R, "Implemented"), state(S, "Developed")], resource: playbook("refactoring") },
  { name: "Prototype", objective: "Settle one design decision with something that is thrown away.", entry: ["A decision is open that running something can settle."],
    result: ["the variants explored, the evidence (screenshots for a visual decision, the observed output or timing for a behavioral one), tradeoffs, your recommendation, and the scratch path."], measures: [], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("prototype") },
  { name: "Visual parity", objective: "Match a baseline picture exactly.", entry: ["The baseline is taken before anything is migrated."],
    result: ["components migrated, the diff result for each, the baseline harness location, what's left."], measures: ["the image diff of each component is zero"], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("visual-parity") },
  { name: "Authoring a skill", objective: "Write or change a skill that changes what an agent does.", entry: ["A procedure is worth keeping as a skill."],
    result: ["summary of the skill, key design decisions, validation notes."], measures: [], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("authoring-a-skill") },
  { name: "Eval", objective: "Find out whether a variant is better, without the candidates knowing.", entry: ["The variants, the tasks, the checks and the threshold are fixed before the first run."],
    result: ["variant under test, checks and rubric, per-candidate notes, judge's verdict (if run), blinded pairs (when prose or judgment matters), your synthesis, and a recommendation for whether to promote, trim, or reject the variant."], measures: ["the checks and the threshold fixed beforehand"], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("eval") },
  { name: "Babysit", objective: "Take a pull request to where it may merge.", entry: ["A pull request is open and somebody asks how it stands or to drive it."],
    result: [], measures: [], consistencyRules: "The one who opened a pull request owns it until it merges, and merging needs no person (EE-347).", reaches: [state(S, "Developed")], resource: playbook("babysit") },
  { name: "Shipping", objective: "Put on main what was verified, and nothing else.", entry: ["Somebody who did not write the code passed it."],
    result: ["the verified run and its ceiling, each PR's verdict and who produced it, what landed and how you confirmed it, and what the next gap needs."], measures: [], consistencyRules: `${LANDS} There is no pass with notes.`, reaches: [state(R, "Verified"), state(S, "Ready"), state(T, "Done")], resource: playbook("shipping") },
  { name: "Autonomous run", objective: "Drive to a stated end without stopping.", entry: ["The end is a condition that can be checked."],
    result: ["the exit condition, iterations run, what landed, what was discarded, final predicate state."], measures: ["whether the condition holds"], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("autonomous-run") },
  { name: "Autopilot-full", objective: "Carry many pull requests to main, each with one owner and a check by somebody else.", entry: ["A person gave the go for the queue."],
    result: ["catch the operator up per the **ketchup** skill, covering each PR's state and verdict, what merged, countersigns and why, open operator gates, and parked follow-ups, with links to each PR and the trails."], measures: [], consistencyRules: `${LANDS} ${KEEPS_SKELETON}`, reaches: [state(R, "Verified"), state(S, "Ready"), state(T, "Done")], resource: playbook("autopilot-full") },
  { name: "Autopilot-stack", objective: "Carry many pull requests to verified and stop there.", entry: ["A person gave the go, and merges them alone."],
    result: ["list each PR with its verdict, in place of what merged."], measures: [], consistencyRules: KEEPS_SKELETON, reaches: [state(S, "Developed")], resource: playbook("autopilot-stack") },
  { name: "Session pickup", objective: "Go on where another agent stopped, without doing its work again.", entry: ["The trail of earlier work is there."],
    result: ["where the prior agent stopped, what you inherited vs redid (ideally nothing redone), the resume point, and the outcome."], measures: [], consistencyRules: "A builder starts from the comment headed Where I stopped on the pull request.", reaches: [state(T, "In Progress")], resource: playbook("session-pickup") },
  { name: "Pause safely", objective: "Stop where somebody else can go on.", entry: ["A person asks for a pause."],
    result: ["where you are in the loop, what's on disk versus still in your head (paths, no diff dumps), the commits you made and whether the tree is clean, and the first action on resume."], measures: [], consistencyRules: "The note goes on the pull request as a comment headed Where I stopped.", reaches: [], resource: playbook("pause-safely") },
  { name: "Multi-phase plan", objective: "Write the plan of work that takes several pull requests.", entry: ["The change is more than a file or two with an obvious approach."],
    result: ["the plan path, the PR ids with their dependencies and the review-gated set, and what stays unproven."], measures: [], consistencyRules: "The plan is roadmap items and build records, and their state is worked out from them.", reaches: [state(R, "Identified"), state(T, "Identified")], resource: playbook("multi-phase-plan") },
  { name: "Worktree cleanup", objective: "Win back space without losing anybody's work.", entry: ["The disk is filling up with worktrees."],
    result: ["`df -h /` before and after with space reclaimed, the worktrees pruned, and a one-line reason for each held back (in-use by which chat, or uncommitted work)."], measures: ["the space won back"], consistencyRules: AS_WRITTEN, reaches: [], resource: playbook("worktree-cleanup") },
  { name: "Opening a PR", objective: "Put a change up so that a reader knows in a minute what it does.", entry: ["Another practice has left a change that is ready."],
    result: [], measures: [], consistencyRules: "before-push.ts pushes it once its checks and its reader pass (EE-763). The body also names the skills loaded and holds a Tokens line.", reaches: [], resource: playbook("opening-a-pr") },
];

/** How Daedalus is built, as a method on the standard's kernel. */
export const METHOD: Method = {
  name: "Building with pstack and Daedalus",
  purpose: "Build software from a design somebody agreed, so that what lands is what was asked for and is shown to work.",
  baseKernel: { name: "Essence 1.2", alphas: ["Stakeholders", "Opportunity", "Requirements", "Software System", "Work", "Team", "Way-of-Working"] },
  practices: PRACTICES,
};
