# Shared lessons

Read the relevant section before the matching task. This file holds cross-task lessons; task-specific lessons belong in `LESSONS.md` beside the relevant skill. Stable repository policy stays in `AGENTS.md`.

## Generation scripts

Read before writing long scripts for figures, diagrams, or batch generation.

- **Problem:** Long inline scripts with quotes and backslashes can break tool-call serialization or shell quoting.
- **Prevention:** Save a named script with the file-writing tool, then run it with a short command. Retain reusable generators so they can be rerun and adjusted.
- **Verification:** Check the command's exit status and inspect the generated output, not just whether a file exists.

## Maintaining lessons

- Add a lesson for a recurring problem or a significant failure worth preventing, not every task or correction.
- Use **problem → prevention → verification**; keep one failure mode per entry.
- Update an existing entry instead of appending a duplicate. Remove advice when its cause no longer applies.
- Keep task-specific entries beside their skill and add an explicit read trigger to that skill.
- Promote essential checks into the relevant workflow checklist; keep supporting context here rather than duplicating it.
