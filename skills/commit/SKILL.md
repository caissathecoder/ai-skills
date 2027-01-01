---
name: commit
description: Commit changes in Git as focused commits with Conventional Commits messages. Use when the user asks to commit, save or check in their work, split changes into separate commits, or write or fix a commit message, even if they don't mention Conventional Commits. Not for pull request descriptions, releases or rewriting commits that are already pushed.
license: MIT
---

# Commit

Turn the current changes into commits that each do one thing, with messages
that follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/#specification).

If the user only wants a message, write it and do not commit.

## Steps
1. Look first: `git status`, `git diff`, `git diff --staged`, the contents of
   untracked files, and `git log -10`. If a merge, rebase, cherry-pick or
   revert is in progress, don't split anything: say so, and only finish it
   if that is what the user asked for.
2. Find the repository's own rules: contributor docs, commitlint config,
   commit hooks (`git config core.hooksPath`, `.husky/`), then recent history.
   They decide which types and scopes are allowed.
3. Decide what goes in:
   - **Something is already staged:** the user chose it. Commit exactly that,
     leave everything else alone, and mention what was left.
   - **Nothing is staged:** group the changes by purpose, one commit each.
     A fix and its test belong together; a fix and an unrelated feature don't.
     Don't split so far that a commit breaks the build.
4. Stage each group by explicit path. Avoid `git add -A` and `git commit -a`,
   which pick up files nobody looked at.
   When one file holds two purposes, save its diff, keep only the hunks for
   this commit, and apply that with `git apply --cached --recount <patch>`
   (`git add -p` needs a terminal). If the hunks can't be separated cleanly,
   commit the file whole and say so.
5. Read `git diff --staged` before each commit. Leave out secrets, local
   config, build output and debugging leftovers, and tell the user which
   files and why, without printing secret values. If a secret was staged by
   the user, stop and ask.
6. Commit. Pass a multi-line message with `git commit -F <file>` or on stdin,
   so the shell can't change it. Keep that file outside the project.
7. Check `git log` and `git status`, then report each commit's hash and
   subject, and anything left uncommitted.

## Message

```
<type>[(scope)][!]: <description>

[body]

[footers]
```

**Type** comes from what the change does, not which files it touches:

| Type | Use for |
|---|---|
| `feat` | New behaviour for users of the code. Required for features. |
| `fix` | Corrects wrong behaviour. Required for bug fixes. |
| `perf` | Same behaviour, faster or lighter |
| `refactor` | Same behaviour, different structure |
| `docs`, `test`, `style` | Only documentation, tests or formatting |
| `build`, `ci` | Dependencies and packaging; pipelines |
| `chore` | Upkeep that fits nothing above |

- **Scope:** optional; a noun for the part of the codebase. Reuse scopes
  already in the history, and leave it out if the change is broad.
- **Description:** say what the change does, specifically. Imperative mood,
  no final period, whole first line within about 72 characters.
- **Body:** optional, after one blank line. Explain why, or what a reader
  couldn't tell from the diff. Skip it when the subject says enough.
- **Footers:** after one blank line, as `Token: value` or `Token #value`, with
  `-` instead of spaces in the token (`Reviewed-by: Ana`). Only reference
  issues or people you have seen in the conversation or repository.

**Breaking changes:** check whether existing users would have to change
something: a removed or renamed function, option, endpoint, field or setting,
a new required input, or a changed default. If so, put `!` before the colon
and say what to do in a footer. `BREAKING CHANGE` must be uppercase. Any type
can be breaking.

```
feat(api)!: return order totals in cents

Floating-point totals caused rounding errors in invoices.

BREAKING CHANGE: `total` is now an integer number of cents. Divide by 100
to get the previous value.
```

## Rules
- If a hook rejects the commit, nothing was committed. Fix the cause and
  commit again. Don't use `--no-verify`, and don't `--amend`, which would
  change the previous commit. If the fix means changing code beyond
  formatting, ask first.
- Commit to the current branch. Don't push, amend, switch branches or change
  Git config unless the user asks.
- Don't edit files just to make a commit tidier, and never discard changes.
