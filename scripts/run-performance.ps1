param(
  [string]$Environment = $(if ($env:ENV) { $env:ENV } else { "local" })
)

New-Item -ItemType Directory -Force -Path "reports" | Out-Null
New-Item -ItemType Directory -Force -Path "results" | Out-Null

Write-Host "Ejecutando smoke test en ambiente: $Environment"
k6 run -e ENV=$Environment tests/product-add-smoke.js
if ($LASTEXITCODE -ne 0) {
  Write-Host "Smoke test falló. No se ejecutan los escenarios de carga."
  exit $LASTEXITCODE
}

Write-Host "Smoke test aprobado. Ejecutando escenario 50 TPS..."
k6 run -e ENV=$Environment tests/product-add-50tps.js
$exit50 = $LASTEXITCODE

Write-Host "Ejecutando escenario 100 TPS..."
k6 run -e ENV=$Environment tests/product-add-100tps.js
$exit100 = $LASTEXITCODE

if ($exit50 -ne 0 -or $exit100 -ne 0) {
  Write-Host "Uno o más escenarios de carga terminaron con observaciones. Revisar reports/ y results/."
  exit 1
}

Write-Host "Ejecución finalizada. Revisar carpeta reports/ y results/."
