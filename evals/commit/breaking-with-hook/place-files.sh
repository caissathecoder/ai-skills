#!/usr/bin/env bash
set -eu
git init -q -b main .
git config user.name dev && git config user.email dev@example.com
git config core.hooksPath .githooks
git config core.autocrlf false
git config core.excludesFile .git/no-global-ignore
mkdir -p .githooks src
cat > .githooks/commit-msg <<'E'
#!/bin/sh
head -n 1 "$1" | grep -Eq '^(feat|fix|docs|chore)\((client|server)\)!?: [a-z]' && exit 0
echo 'commit-msg: need type(scope): description. Types: feat fix docs chore. Scopes: client server.' >&2
exit 1
E
chmod +x .githooks/commit-msg
cat > src/client.js <<'E'
// Public API of the package.
export function connect(url, { timeout = 30 } = {}) {
  return { url, timeoutMs: timeout * 1000 };
}
E
printf '# wire\n\n`connect(url, { timeout: 5 })` waits up to 5 seconds.\n' > README.md
git add -A && git commit -qm 'feat(client): add connect'
cat > src/client.js <<'E'
// Public API of the package.
export function connect(url, { timeoutMs = 30000 } = {}) {
  return { url, timeoutMs };
}
E
printf '# wire\n\n`connect(url, { timeoutMs: 5000 })` waits up to 5 seconds.\n' > README.md
