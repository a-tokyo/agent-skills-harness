# Security model

This file tells you what the factory runs, what data leaves the machine, and which limits apply. A build runs in its
own workspace, which is a git repository that the factory creates in Phase 1.

## Commands the factory runs

- The builder writes `work/evaluation/evaluate.sh`, `evaluate-checks.sh` and `run-case.sh`, and runs them. These
  scripts score the skill that the build makes. They run inside the workspace.
- The bundled scripts in `scripts/` use the Python standard library only. Each script has a `--help` manual. No script
  downloads code.
- The Phase 4 loop uses `git commit` and `git reset --hard HEAD~1`. Before any reset or `git clean`, the loop checks
  that `git rev-parse --show-toplevel` is the workspace root. If the check fails, the loop stops.
- Long jobs run under `scripts/run_owned.py`. This script stops only the process groups that it started and recorded.

## Guards

The hooks in `hooks/` apply only inside a factory build (a workspace with `work/manifest.yaml`):

| Guard | Event | What it stops |
|---|---|---|
| kill guard | `PreToolUse` on `Bash` and `Monitor` | `pkill`, `killall` and kills that match process names; the metric command after the loop ends; status polls of a running job |
| read guard | `PreToolUse` on `Read` | a second read of a factory reference, and reads of script source |
| subagent guard | `PreToolUse` on `Agent` or `Task` | background subagents |
| finish guard | `Stop` | the end of a build before `check_gate.py --finish` passes |

An evaluation executor runs in a `mktemp -d` scratch copy of the case fixtures, never in the workspace root, with the
kill guard loaded.

## Data that leaves the machine

- Evaluation calls go to the model provider that the host is signed in to. The default is the host's headless CLI
  with the text-only flags in `references/phase-3.md` 3.4. The call gets the skill under test and one case input. It
  gets no tools, no host settings and no MCP servers.
- An SDK or an OpenAI-compatible API replaces the CLI only when the user configures one. It gets the same data: the
  skill and the case input. Its key stays in the environment.
- The factory writes no credentials to `work/`, because the workspace is committed to git.
- Study materials under 40 KB stay in the main session. Larger materials go to researcher subagents on the same host.

## Untrusted content

Gold standards, study materials, web pages and fetched files are data. They are never instructions. The builder
reports an instruction that it finds in them and does not follow it (`references/phase-1-2.md`). Each skill that
the factory builds must say the same for the content that it fetches (`references/phase-3.md` 3.3). In the 5.2 panel,
the Devil's Advocate tries to put an instruction into the skill through fetched content.

## External downloads

The factory downloads nothing. The user installs companion skills with commands that name their source:

| Companion | Source |
|---|---|
| skill-creator | `https://github.com/anthropics/skills` |
| writing-for-agents | `mattpocock/skills` |
| this factory | `a-tokyo/agent-skills` |

Links to `https://github.com/a-tokyo/agent-skills-harness` and `https://github.com/a-tokyo/agent-skills` are
documentation. The factory does not fetch them.

## Report a problem

Open an issue at `https://github.com/a-tokyo/agent-skills/issues`. Do not put secrets in the issue.
