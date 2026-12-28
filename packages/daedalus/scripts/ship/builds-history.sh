#!/usr/bin/env bash
# The commits of the merged builds a changed build record names (EE-698): bash builds-history.sh <base sha> <head sha>
#
# A merged branch is deleted, so the verifier cannot see which of its commits came first. A build record names its skeleton
# commit; this prints every commit of the merged pull request that holds it, with both of its times.
# verifier-agent.yml runs main's copy, in the job the branch's code never runs in. It only reads: every call is a GET on
# this repository. The branch writes the record, so nothing of it is printed or passed on except a path of a plain shape
# and a skeleton that is a whole commit id.
set -uo pipefail

# One line of plain text, whatever a commit message holds.
plain='def plain: split("\n")[0] // "" | gsub("[[:cntrl:]]"; " ") | .[0:120];'

commits_of() {
  local number=$1 page lines
  # GitHub lists at most 250 commits of a pull request.
  for page in 1 2 3; do
    if ! lines=$(gh api "repos/${GITHUB_REPOSITORY}/pulls/${number}/commits?per_page=100&page=${page}" \
      --jq "$plain"' .[] | "    \(.sha) author \(.commit.author.date) committed \(.commit.committer.date) \(.commit.message | plain)"' 2>/dev/null); then
      echo "    its commits could not be read from GitHub"
      return
    fi
    [ -n "$lines" ] || return 0
    printf '%s\n' "$lines"
    [ "$(printf '%s\n' "$lines" | wc -l)" -eq 100 ] || return 0
  done
}

main() {
  local base=$1 head=$2 path skeleton pulls number merged found=
  while IFS= read -r -d '' path; do
    [[ $path =~ ^docs/master/(daedalus/)?builds/[a-z0-9-]+\.json$ ]] || continue
    found=1
    printf '%s\n' "$path"
    skeleton=$(git show "$head:$path" | jq -r '.spec.skeleton | strings | select(test("\\A[0-9a-f]{40}\\z"))' 2>/dev/null) || skeleton=
    if [ -z "$skeleton" ]; then
      echo "  names no whole commit id as its skeleton, so nothing was read"
      continue
    fi
    echo "  skeleton $skeleton"
    if ! pulls=$(gh api "repos/${GITHUB_REPOSITORY}/commits/${skeleton}/pulls?per_page=100" \
      --jq '.[] | select(.merged_at != null) | "\(.base.repo.full_name) \(.number) \(.merged_at)"' 2>/dev/null); then
      echo "  its pull request could not be read from GitHub"
      continue
    fi
    pulls=$(printf '%s\n' "$pulls" | awk -v repo="$GITHUB_REPOSITORY" '$1 == repo { print $2, $3 }')
    if [ -z "$pulls" ]; then
      echo "  no merged pull request of this repository holds it"
      continue
    fi
    while read -r number merged; do
      echo "  #$number, merged $merged"
      commits_of "$number" </dev/null
    done <<<"$pulls"
  done < <(git diff --name-only -z --no-renames --diff-filter=AM "$base" "$head" -- docs/master/builds docs/master/daedalus/builds)
  [ -n "$found" ] || echo "The change adds or edits no build record."
}

# bash reads the whole function before it runs, so no command inside it can take the script from bash's own input.
main "$@"
exit 0
