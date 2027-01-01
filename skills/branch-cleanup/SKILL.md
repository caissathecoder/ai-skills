---
name: branch-cleanup
description: Find Git branches that are safe to delete, including squash-merged ones, and delete them after the user approves. Use when the user wants to clean up, prune, tidy or delete old, merged, stale or leftover branches, locally or on the remote, or asks which branches they can remove. Not for deleting files, commits or worktrees, or for recovering a lost branch.
license: MIT
---

# Branch Cleanup

Delete branches whose work is already in the default branch, and nothing else.
Deleting a branch can remove the last pointer to someone's work, so prove each
one is merged, show the evidence, and get approval before deleting.

## 1. Gather
- Update without pruning: `git fetch --no-prune <remote>`. A remote-tracking ref
  can be the last copy of a deleted branch, so don't prune before approval.
  If the fetch fails, say the results may be out of date.
- Find the default branch: `git ls-remote --symref <remote> HEAD`, or ask.
  Don't assume `main`. Compare against its remote copy (`<base>` below, such
  as `origin/main`), or the local one if there is no remote.
- List branches with their details:
  `git for-each-ref refs/heads --format='%(refname:short) %(objectname) %(committerdate:short) %(authorname) %(upstream:short) %(worktreepath)'`
- List what still exists on the server: `git ls-remote --heads <remote>`.
- If the host's tool is available (such as `gh` or `glab`), list open and merged
  pull requests with their head branch, base branch and head commit.

Look at remote branches only if the user asked about the remote. Classify each
by its own tip (`<remote>/<branch>`), which can differ from the local branch of
the same name.

**Never propose:** the current branch, the default branch, long-lived branches
(`develop`, `staging`, `release/*` and similar, or ones the project's docs or CI
name), branches checked out in any worktree, and the head or base of an open
pull request.

## 2. Classify
For each remaining branch, stop at the first test that proves it merged:

1. **Merged:** `git merge-base --is-ancestor <branch> <base>` succeeds.
   If the tip is also on the base's own line of commits
   (`git rev-list --first-parent <base>`), it was either merged by fast-forward
   or never worked on. Check `git reflog show --format=%gs <branch>`: a `commit`
   entry, or a merged pull request with this tip, means merged. Otherwise it
   may be brand new, so list it under "Keeping", say that deleting it loses no
   commits, and delete it only if the user names it.
2. **Rebased:** `git cherry <base> <branch>` prints at least one line and every
   line starts with `-`. It skips merge commits, so don't rely on it if
   `git rev-list --merges <base>..<branch>` prints anything.
3. **Squash-merged:** squash the branch yourself and look for that patch. This
   changes no branch or file.
   ```
   git merge-base <base> <branch>                           # gives <fork>
   git commit-tree "<branch>^{tree}" -p <fork> -m squash    # gives <squash>
   git cherry <base> <squash>                               # "-" means merged
   ```
4. **Merged pull request:** its head commit equals the branch tip and it was merged
   into the default branch. If the tip is different, commits were added later.

Anything else is **not merged**. These do not prove a merge:
- The upstream is gone. A pull request closed without merging looks the same.
- `git branch -d` would accept it. It compares with the branch's upstream or the
  current branch, not with the default branch.
- The branch is old, or its name matches a merged pull request.

## 3. Ask
Show two tables, then stop and wait for an answer:

- **Safe to delete:** branch | tip (short hash) | last commit date | how it was merged
- **Keeping:** branch | last commit date | reason. For unmerged branches, give the
  number of commits not in the default branch and whether they exist on the remote.

Ask about local and remote branches separately. Deleting a remote branch affects
everyone. Point out any that were last committed to by someone else.

If the user's request already said to delete without asking, that approves the
"safe to delete" list for the places they named, and nothing more. Delete a
branch from "Keeping" only if the user names it after seeing the reason.

## 4. Delete
Delete only approved branches, by name. First check that each tip is still the
hash you showed; if it moved, skip it and say so.

- Local: `git branch -D <branch>`. `-d` refuses squash-merged branches, and your
  own check already proved the merge.
- Remote: `git push --force-with-lease=refs/heads/<branch>:<full-hash> <remote> :refs/heads/<branch>`
  This fails if someone pushed in the meantime.

Don't remove worktrees, prune remote-tracking refs, switch branches or run
garbage collection unless the user asks.

## 5. Report
List what was deleted and what was skipped, with a restore command for each:
`git branch <branch> <full-hash>` for a local branch, and
`git push <remote> <full-hash>:refs/heads/<branch>` for a remote one. They work
until Git garbage-collects the commits, usually a few weeks.
