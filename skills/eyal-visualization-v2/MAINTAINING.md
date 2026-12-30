# Maintaining eyal-visualization-v2

Maintainer notes. Agents building a dashboard do not need this file.

Willow counts `references/*.md` as references and `assets/*` as assets. HTML starters **must** live in `assets/` (not `examples/`) or Willow shows 0 assets. Agents Read markdown when SKILL.md links it. Copy HTML starters from disk; do not Read them into context.

## Shipping an update

For local-only validation use `bash scripts/ship.sh --check-only`. It checks all version stamps and runs preship, then exits before sync or push. Preship requires all four rendered HTML assets to pass `scripts/number-check.cjs`. Install Chrome and the pinned browser driver per [Number formatting](SKILL.md#number-formatting). The local `.check-deps` directory is excluded from both syncs. Run `node scripts/test-numbers.cjs` for boundary and negative browser fixtures. Before Stash, run the gate again on the actual dashboard, never just the starters.

Preship also runs `node scripts/test-story.cjs`. It exercises the analytics starter's ranked bars, keyboard drill-down, closed details and responsive layout, then runs the [date window](references/state-patterns.md#date-window) and [dated line](references/chartjs-configs.md#dated-lines) snippets directly from the references. The test checks behavior, not whether a finding is supported by the source.

After **any** edit to this skill:

1. Keep `~/.cursor/skills/eyal-visualization-v2` as the working copy.
2. **Bump the version in three places, always together:** [`VERSION`](VERSION), the YAML `version`, and the visible stamp under the h1. A behavior change (new rule, new default, new gate) is a minor bump; wording only is a patch.
3. Run `bash ~/.cursor/skills/eyal-visualization-v2/scripts/ship.sh`. It:
   - refuses to ship if the three version values differ
   - runs `scripts/preship.sh`: the starter must pass `copy-check.py` and `lint_recs.py` on `#view-recommendations` and `#view-overview`. The `--starters` browser check verifies that all four assets start dark even with a light OS preference, switch to light and back, and show the correct icon and label.
   - syncs `~/.claude/skills/eyal-visualization-v2`
   - pushes to `eyalbou/eyal-visualization-v2` (public, Willow import) and `eyalbou/eyal-personal-skills` (private kit)
4. In Willow: Add Skill / the skill card → **resync From GitHub**. Push does not auto-update Willow.

## Am I on the latest?

```bash
cat ~/.cursor/skills/eyal-visualization-v2/VERSION
gh api repos/eyalbou/eyal-visualization-v2/contents/skills/eyal-visualization-v2/VERSION \
  --jq '.content' | base64 -d
```

Different values mean the local copy is stale: `git pull` the repo, or resync From GitHub in Willow.

## Vendored code

`scripts/deslop.py` is SlopMonster's linter (MIT, Jack Roberts), pinned at commit `f261dbf`. Do not edit it; `lint_recs.py` wraps it. To update, re-copy `tools/deslop.py` from https://github.com/ItsssssJack/SlopMonster and keep the three-line provenance header.
