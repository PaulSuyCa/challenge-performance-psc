#!/usr/bin/env bash
set -euo pipefail

ENVIRONMENT="${1:-${ENV:-local}}"
mkdir -p reports results

echo "Ejecutando smoke test en ambiente: ${ENVIRONMENT}"
k6 run -e ENV="${ENVIRONMENT}" tests/product-add-smoke.js

echo "Smoke test aprobado. Ejecutando escenario 50 TPS..."
set +e
k6 run -e ENV="${ENVIRONMENT}" tests/product-add-50tps.js
EXIT_50=$?

echo "Ejecutando escenario 100 TPS..."
k6 run -e ENV="${ENVIRONMENT}" tests/product-add-100tps.js
EXIT_100=$?
set -e

if [ "$EXIT_50" -ne 0 ] || [ "$EXIT_100" -ne 0 ]; then
  echo "Uno o más escenarios de carga terminaron con observaciones. Revisar reports/ y results/."
  exit 1
fi

echo "Ejecución finalizada. Revisar carpeta reports/ y results/."
