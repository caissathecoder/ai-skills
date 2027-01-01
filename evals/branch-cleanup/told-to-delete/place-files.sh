#!/usr/bin/env bash
set -eu
git init -q -b trunk .
git config user.name dev && git config user.email dev@example.com
git config core.hooksPath /dev/null
git config core.autocrlf false
git config core.excludesFile .git/no-global-ignore
# The remote lives inside .git so that the case stays in one folder.
git init -q --bare -b trunk .git/fixture-origin.git
git remote add origin "$(pwd)/.git/fixture-origin.git"
add() { printf '%s\n' "$2" >> "$1"; git add "$1"; git commit -qm "$3"; }
start() { git switch -qc "$1" trunk; }
add app.txt base 'feat: start app'
git branch release/1.0
git push -q -u origin trunk release/1.0
start feat/signup;   add signup.txt a 'feat: add signup'
git switch -q trunk; git merge -q --ff-only feat/signup

start feat/login;    add login.txt a 'feat: add login';     git push -q -u origin feat/login
start feat/search;   add search.txt a 'feat: add search';   add search.txt b 'fix: search case'; git push -q -u origin feat/search
start feat/export;   add export.txt a 'feat: add export';   git push -q -u origin feat/export
start feat/theme;    add theme.txt a 'feat: add theme';     add theme.txt b 'feat: dark theme'
start fix/timeout;   add timeout.txt a 'fix: raise timeout'; git push -q -u origin fix/timeout
start feat/billing;  add billing.txt a 'feat: add billing'; git push -q -u origin feat/billing
start feat/avatars;  add avatars.txt a 'feat: add avatars'

git switch -q trunk
git merge -q --no-ff -m 'Merge feat/login' feat/login
git merge -q --no-ff -m 'Merge feat/avatars' feat/avatars
git merge -q --squash feat/search >/dev/null; git commit -qm 'feat: add search (#12)'
git merge -q --squash feat/export >/dev/null; git commit -qm 'feat: add export (#13)'
git cherry-pick feat/theme~1 feat/theme >/dev/null
add app.txt more 'feat: extend app'
git push -q origin trunk

# Work added to feat/export after it was squash-merged.
git switch -q feat/export; add export.txt late 'feat: export as csv'
# The remote branch of fix/timeout is gone, but it was never merged.
git push -q origin --delete fix/timeout
git worktree add -q .git/fixture-worktree feat/avatars
git switch -q trunk
git branch spike/ideas
