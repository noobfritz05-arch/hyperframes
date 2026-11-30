#!/usr/bin/env bash
# Keep this skill identical in every session: main is the shared, always-current copy.
#
#   sync_skill.sh pull      # before starting work: merge the newest skill from main into this branch
#   sync_skill.sh publish   # after committing a skill improvement: share it on main (skill folder only)
#
# The user allowed pushing ONLY .claude/skills/banal-satire-video/ to main (no pull request needed).
# publish first merges main (so other sessions' progress is kept), pushes the session branch, then
# puts exactly this folder onto the newest main in a separate commit and pushes it (retries on races).
set -euo pipefail
ROOT="$(git rev-parse --show-toplevel)"
cd "$ROOT"
DIR=".claude/skills/banal-satire-video"
BR="$(git rev-parse --abbrev-ref HEAD)"
retry() { local n=0; until "$@"; do n=$((n + 1)); [ $n -ge 4 ] && return 1; sleep $((n * 2)); done; }

merge_main() {
  retry git fetch -q origin main
  if git merge-base --is-ancestor origin/main HEAD; then echo "skill: already contains main"; return 0; fi
  if ! git merge --no-edit -q origin/main; then
    echo "skill: merge conflict with main – resolve by keeping BOTH sides' improvements (see learnings), then commit and run publish" >&2
    git diff --name-only --diff-filter=U >&2
    exit 2
  fi
  echo "skill: merged the newest version from main"
}

case "${1:-}" in
  pull)
    merge_main
    ;;
  publish)
    if [ -n "$(git status --porcelain -- "$DIR")" ]; then
      echo "skill: commit your changes to $DIR first" >&2
      exit 1
    fi
    merge_main
    retry git push -q -u origin "$BR"
    MSG="$(git log -1 --format=%B HEAD)"
    for attempt in 1 2 3 4; do
      retry git fetch -q origin main
      TMP="$(mktemp -d)"
      GIT_LFS_SKIP_SMUDGE=1 git worktree add -q --detach "$TMP" origin/main 2>/dev/null
      rm -rf "$TMP/$DIR"
      mkdir -p "$TMP/$(dirname "$DIR")"
      git archive HEAD "$DIR" | tar -x -C "$TMP"
      # keep the .gitignore allow-list line that makes the folder trackable
      grep -q "^!$DIR\$" "$TMP/.gitignore" 2>/dev/null || printf '!%s\n' "$DIR" >> "$TMP/.gitignore"
      (
        cd "$TMP"
        git add -A -f "$DIR" .gitignore
        if git diff --cached --quiet; then echo "skill: main is already up to date"; exit 0; fi
        git commit -q -m "sync(banal-satire-video): $(printf '%s' "$MSG" | head -1)" -m "From branch $BR." -m "$(printf '%s' "$MSG" | grep -E '^(Co-Authored-By|Claude-Session):' || true)"
        git push -q origin HEAD:main
      ) && ok=1 || ok=0
      git worktree remove --force "$TMP"
      if [ $ok = 1 ]; then
        # bring the sync commit back into the branch right away (same content on both sides → clean merge),
        # so branch and main never drift apart and the next publish does not conflict with itself
        retry git fetch -q origin main
        git merge --no-edit -q origin/main && retry git push -q origin "$BR"
        echo "skill: published to main"
        exit 0
      fi
      echo "skill: main moved or push refused, retrying ($attempt)" >&2
      sleep $((attempt * 2))
    done
    echo "skill: could not push to main (branch protection?). Tell the user; the branch has the change." >&2
    exit 3
    ;;
  *)
    echo "usage: sync_skill.sh pull | publish" >&2
    exit 1
    ;;
esac
