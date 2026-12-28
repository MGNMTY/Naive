#!/usr/bin/env bash
# Whether the merge queue already ran the whole of test.yml on every commit a push brings to main (EE-759).
#   packages/daedalus/scripts/ship/queue-passed.sh <owner/repo> <before> <sha>     run in the repository's folder
# Prints true or false. The queue tests the very commit that becomes main's, so running it again on main tests nothing
# new. It prints false, and main runs the suite, when one commit has no such run and whenever GitHub or git gives no
# answer: main is never left untested because a question failed.
set -uo pipefail

repo=$1 before=$2 sha=$3
no() { echo "$1; the suite runs" >&2; echo false; exit 0; }

commits=$(git rev-list "$before..$sha" 2>/dev/null) || no "git does not know the commits of $before..$sha"
[ -n "$commits" ] || no "the push brings no commit"
for commit in $commits; do
  runs=$(gh api "repos/$repo/actions/workflows/test.yml/runs?head_sha=$commit&event=merge_group&per_page=100") || no "GitHub gave no answer about $commit"
  passed=$(jq --arg sha "$commit" '[.workflow_runs[] | select(.event == "merge_group" and .head_sha == $sha and .status == "completed" and .conclusion == "success")] | length' <<< "$runs" 2>/dev/null) || no "GitHub's answer about $commit cannot be read"
  [ "${passed:-0}" -gt 0 ] || no "the queue has no passing run on $commit"
done
echo true
