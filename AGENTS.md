# AGENTS.md

Instructions for any coding agent working in this repository. This is the single source of truth; `CLAUDE.md` only imports it.

## What this is

A collection of agent skills in the open [Agent Skills](https://agentskills.io/specification) format, installable into any harness that supports it. There is no build or lint step.

## Layout

```
skills/<name>/
  SKILL.md       required: YAML frontmatter + Markdown instructions
  scripts/       optional: executable code
  references/    optional: docs loaded only when needed
  assets/        optional: templates, images, data
```

The installer (`npx skills`) finds skills by looking for `SKILL.md` under `skills/`. Don't put a template or example `SKILL.md` anywhere in the repo: it can be offered to users as a real skill.

`.claude-plugin/marketplace.json` publishes the same skills as a Claude Code plugin. When you add, rename or remove a skill, update its `skills` list.

Test cases live in `evals/<name>/<case>/`, outside the skill, because the installer copies everything in a skill's folder. Each case has the prompt (`prompt.md`), one expected result per file in `graders/`, and sample input that `place-files.sh` sets up in the current folder. The sample apps in `evals/security-audit/` are vulnerable on purpose, with made-up secrets: don't fix or deploy them.

When testing a skill against a no-skill baseline, make sure the baseline agent can't see the skill's text. Subagents may inherit it from the conversation.

## Skill rules

- `name` (required) must equal the folder name: 1-64 characters, lowercase letters, digits and single hyphens, no hyphen at either end.
- `description` (required) is 1-1024 characters and says both what the skill does and when to use it. Agents choose skills from this text alone.
- Set `license: MIT`, because the root `LICENSE` isn't copied when a skill is installed. Don't add third-party material unless its license allows it; keep its license file in the skill folder and name it in `license`.
- Other optional fields allowed by the spec: `compatibility`, `metadata`, `allowed-tools`. Don't add harness-specific fields.
- Keep skill bodies harness-neutral: describe the action ("search the files") rather than naming one harness's tool, and refer to bundled files by path relative to the skill folder.
- Keep `SKILL.md` under 500 lines. Move detail to `references/`, linked directly from `SKILL.md`.
- Each skill must be self-contained, because skills are installed individually. Never reference files outside the skill's own folder.

## Commits

Use [Conventional Commits](https://www.conventionalcommits.org): `<type>[(scope)][!]: <description>`

- Types: `feat`, `fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, `style`, `revert`.
- Use the skill name as the scope when a commit touches one skill: `feat(my-skill): add export step`.
- A change to a skill's instructions is `feat` or `fix`, not `docs`. `docs` is for repository documentation.
- Mark breaking changes, such as renaming or removing a skill, with `!` or a `BREAKING CHANGE:` footer.

`.githooks/commit-msg` enforces the format. Enable it once per clone:

```
git config core.hooksPath .githooks
```
