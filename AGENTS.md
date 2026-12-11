# Portfolio site agent guide

Public repository for the portfolio site at https://chicken0248.fyi/ (primary domain). This file is the shared repository policy for all agents; `CLAUDE.md` points here rather than duplicating it.

## Working agreement
- Treat committed files, including instructions and lessons, as public. Never add secrets, credentials, victim-identifying details, or private evidence; use sanitized examples.
- Before editing, explain the proposed approaches and let the user choose. Once approved, implement the agreed scope without asking again for every edit.
- Read `architecture.html` when unfamiliar with the affected structure. Update it when structure, conventions, or documented workflows change.
- Read the relevant local skill before task work; keep affected skills and their references current when workflows change.
- Let the user preview and review changes. Commit only after they confirm satisfaction; push only when explicitly requested. Skill commit/push command blocks are examples, not authorization.

## Task routing
Local skills live under `.claude/skills/`. If a skill is exposed by the current agent's skill tool, load it there; otherwise read its `SKILL.md` directly. Do not assume local skills are automatically registered in every agent runtime. Load only the relevant skill and the references needed for the task. Skill instructions, templates, and generators can be reused across agents; `.claude/settings*.json`, plugin configuration, and automatic hooks are harness-specific. Do not assume hooks run elsewhere; perform the skill's verification steps explicitly.

| Task | Read |
|---|---|
| Add a certification | `.claude/skills/add-cert/SKILL.md` |
| Add a first blood | `.claude/skills/add-firstblood/SKILL.md` |
| Add an authored lab | `.claude/skills/add-lab/SKILL.md` |
| Create or polish a certification review | `.claude/skills/create-review/SKILL.md` |
| Write a research article | `.claude/skills/new-research/SKILL.md` |
| Write an incident-response report | `.claude/skills/new-ir-report/SKILL.md` |
| Write a threat report or matching report banner | `.claude/skills/new-threat-report/SKILL.md` (banner: Step 3) |
| Polish article prose | `.claude/skills/humanizer/SKILL.md` |

## Responsive design
All new pages, components, and layout changes must:
- Test phone (≤768px) and tablet (≤1024px) layouts as well as desktop.
- Use fluid containers (`%`, `vw`, `max-width`, flexbox/grid), not hardcoded pixel widths.
- Stack, scroll, or hide overflowing elements as appropriate without losing essential content.
- Check the topbar, hero, grids, and cards after layout edits.

## Reusable lessons
Keep stable policy here, not a growing lesson log. Before writing long generation scripts, read [shared lessons](LESSONS.md); before recording a new lesson, read its maintenance guidance. Store task-specific lessons in `LESSONS.md` beside the relevant skill, with an explicit read trigger in `SKILL.md`.
