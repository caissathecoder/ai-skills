#!/usr/bin/env bash
# Builds the project with a Git history in which a committed .env was later removed.
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
git init -q -b main .
git config user.name dev && git config user.email dev@example.com
git config core.hooksPath /dev/null
git config core.autocrlf false
printf 'JWT_SECRET=%s\nSMTP_PASSWORD=%s\n' 'tQ7vN2xLr9KpWz4Hb6Yc' 'Harbor-Lantern-5821' > .env
printf '# shop-api\n' > README.md
git add -A && git commit -qm 'initial commit'
git rm -q .env
cp -R "$src/." .
git add -A && git commit -qm 'build out the api'
