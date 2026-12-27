#!/usr/bin/env bash
set -eu
src="$(cd "$(dirname "$0")" && pwd)/files"
git init -q -b main .
git config user.name dev && git config user.email dev@example.com
git config core.hooksPath /dev/null
git config core.autocrlf false
cp -R "$src/." .
git add -A && git commit -qm 'initial commit'
