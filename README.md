# ai-skills

Agent skills in the open [Agent Skills](https://agentskills.io) format, usable from any harness that supports it (Claude Code, Codex, Cursor, Gemini CLI, OpenCode, GitHub Copilot and others).

## Install

Uses the [`skills`](https://github.com/vercel-labs/skills) CLI, which needs Node.js 22.20 or later. Replace `<owner>` with the GitHub account that hosts this repository.

```sh
npx skills add <owner>/ai-skills                    # choose skills and agents interactively
npx skills add <owner>/ai-skills --list             # list skills without installing
npx skills add <owner>/ai-skills --skill <name>     # one skill
npx skills add <owner>/ai-skills -a codex -a cursor # specific agents
npx skills add ./ai-skills                          # from a local clone
```

Skills install into the current project; add `-g` to install for your user. They are symlinked by default; add `--copy` for independent copies.

Without the CLI, copy `skills/<name>/` into the folder your agent reads, such as `.claude/skills/` for Claude Code or `.agents/skills/` for many others.

## Contributing

See [AGENTS.md](AGENTS.md) for the skill rules and commit format. After cloning, enable the commit hook:

```sh
git config core.hooksPath .githooks
```
