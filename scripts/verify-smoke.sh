#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
fixture_url="http://127.0.0.1:18080"
export BASE_URL="$fixture_url" ENV=local AUTH_USERNAME=fixture-user AUTH_PASSWORD=fixture-password
mkdir -p reports results
rm -f reports/report-smoke{,-passed,-rejected}.html results/summary-smoke{,-passed,-rejected}.json
k6 version
python3 fixtures/catalog_api.py "$fixture_url" &
fixture_pid=$!
trap 'kill "$fixture_pid" 2>/dev/null || true' EXIT

ready=0
for attempt in {1..30}; do
  if curl --silent --fail --max-time 1 "$fixture_url/health" >/dev/null; then
    ready=1
    break
  fi
  sleep 0.2
done
if [[ "$ready" != 1 ]] || ! kill -0 "$fixture_pid" 2>/dev/null; then
  echo "Local fixture failed to start" >&2
  exit 1
fi

k6 run tests/product-add-smoke.js
grep -q 'APROBADO' reports/report-smoke.html
mv reports/report-smoke.html reports/report-smoke-passed.html
mv results/summary-smoke.json results/summary-smoke-passed.json
status=0
BASE_URL="$fixture_url/reject" k6 run tests/product-add-smoke.js || status=$?
if [[ "$status" != 99 ]]; then
  echo "Expected k6 threshold failure (99), got $status" >&2
  exit 1
fi
grep -q 'OBSERVADO' reports/report-smoke.html
mv reports/report-smoke.html reports/report-smoke-rejected.html
mv results/summary-smoke.json results/summary-smoke-rejected.json
if [[ -n "${GITHUB_STEP_SUMMARY:-}" ]]; then
  printf '### k6 isolated smoke\n\n- Healthy fixture: passed\n- Synthetic 429 fixture: rejected as expected\n- No external service received traffic\n' >> "$GITHUB_STEP_SUMMARY"
fi
python3 - <<'PY'
import json
for case, passed in (("passed", True), ("rejected", False)):
    with open(f"results/summary-smoke-{case}.json") as stream:
        data = json.load(stream)
    assert "setup_data" not in data
    metrics = data["metrics"]
    assert metrics["add_product_requests"]["values"]["count"] == 5
    assert metrics["add_product_success_rate"]["values"]["passes"] == (5 if passed else 0)
    assert metrics["add_product_rate_limited"]["values"]["count"] == (0 if passed else 5)
PY
