#!/usr/bin/env bash
# The analytics starter must pass the gates the skill makes every dashboard pass.
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
STARTER="$DIR/../assets/analytics-starter.html"
python3 "$DIR/copy-check.py" "$STARTER" > /dev/null || { python3 "$DIR/copy-check.py" "$STARTER"; exit 1; }
python3 "$DIR/lint_recs.py" "$STARTER" > /dev/null || { python3 "$DIR/lint_recs.py" "$STARTER"; exit 1; }
python3 "$DIR/lint_recs.py" "$STARTER" --id view-overview > /dev/null || { python3 "$DIR/lint_recs.py" "$STARTER" --id view-overview; exit 1; }
FLOW="$DIR/../assets/flow-graph.html"
python3 "$DIR/copy-check.py" "$FLOW" > /dev/null || { python3 "$DIR/copy-check.py" "$FLOW"; exit 1; }
node "$DIR/number-check.cjs" --starters "$STARTER" "$DIR/../assets/app-shell-starter.html" "$FLOW" "$DIR/../assets/funnel-graph.html"
node "$DIR/test-story.cjs"
echo "preship: starter copy, recommendations, overview, flow copy, dark defaults, theme toggles and rendered numbers passed"
