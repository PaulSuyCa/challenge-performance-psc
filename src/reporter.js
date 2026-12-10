function getMetricValue(data, metricName, valueName, defaultValue = 0) {
  return data.metrics?.[metricName]?.values?.[valueName] ?? defaultValue;
}

function getEndpointMetricValue(data, metricName, valueName, defaultValue = 0) {
  return getMetricValue(
    data,
    `${metricName}{endpoint:products_add}`,
    valueName,
    getMetricValue(data, metricName, valueName, defaultValue)
  );
}

function formatNumber(value, decimals = 2) {
  return Number(value || 0).toFixed(decimals);
}

function formatPercent(rate) {
  return `${formatNumber((rate || 0) * 100, 2)}%`;
}

function isNumericScenario(scenarioLabel) {
  return !Number.isNaN(Number(scenarioLabel));
}

function scenarioText(scenarioLabel) {
  return isNumericScenario(scenarioLabel) ? `${scenarioLabel} TPS` : String(scenarioLabel);
}

function resultStatus(data) {
  const results = Object.values(data.metrics || {}).flatMap((metric) =>
    Object.values(metric.thresholds || {})
  );
  const requests = getMetricValue(data, 'add_product_requests', 'count');
  return requests > 0 && results.length > 0 && results.every((threshold) => threshold.ok === true)
    ? 'APROBADO'
    : 'OBSERVADO';
}

export function buildSafeSummary(data) {
  // k6 includes the value returned by setup(), which contains the auth token.
  const { setup_data, ...safeData } = data;
  return JSON.stringify(safeData, null, 2);
}

export function getRunStart(data) {
  const durationMs = data.state?.testRunDurationMs;
  return Number.isFinite(durationMs) ? new Date(Date.now() - durationMs).toISOString() : 'N/D';
}

function businessConclusion(status, scenarioLabel) {
  const target = scenarioText(scenarioLabel);

  if (status === 'APROBADO') {
    return `El servicio respondió correctamente durante el escenario ${target}, sin superar el tiempo máximo de respuesta definido y sin pérdida de iteraciones.`;
  }

  return `El servicio presentó observaciones durante el escenario ${target}. Se recomienda revisar errores HTTP, tiempos altos de respuesta o iteraciones no ejecutadas antes de considerar estable este nivel de carga.`;
}

export function buildConsoleSummary(data, scenarioLabel, durationSeconds = 60) {
  const status = resultStatus(data);
  const productRequests = getMetricValue(data, 'add_product_requests', 'count');
  const actualTps = durationSeconds > 0 ? productRequests / durationSeconds : 0;
  const successful = getMetricValue(data, 'add_product_success_rate', 'passes');
  const rateLimited = getMetricValue(data, 'add_product_rate_limited', 'count');
  const title = isNumericScenario(scenarioLabel) ? `${scenarioLabel} TPS` : scenarioLabel;

  let summary = `\nResumen ejecutivo ${title}\n` +
    `Estado: ${status}\n` +
    `Requests de creación de producto: ${productRequests}\n`;

  if (durationSeconds > 0) {
    summary += `TPS objetivo: ${scenarioLabel} | enviados: ${formatNumber(actualTps)} | exitosos: ${formatNumber(successful / durationSeconds)}\n`;
  }

  summary +=
    `Transacciones exitosas: ${successful} | HTTP 429: ${rateLimited}\n` +
    `Tiempo promedio: ${formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'avg'))} ms\n` +
    `P95: ${formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'p(95)'))} ms\n` +
    `Máximo: ${formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'max'))} ms\n` +
    `Errores HTTP: ${formatPercent(getEndpointMetricValue(data, 'http_req_failed', 'rate'))}\n` +
    `Checks correctos: ${formatPercent(getMetricValue(data, 'checks{endpoint:products_add}', 'rate', getMetricValue(data, 'checks', 'rate')))}\n` +
    `Iteraciones no ejecutadas: ${getMetricValue(data, 'dropped_iterations', 'count')}\n` +
    `Conclusión: ${businessConclusion(status, scenarioLabel)}\n`;

  return summary;
}

export function buildHtmlReport(data, scenarioLabel, startedAt, durationText = '1 minuto', durationSeconds = 60) {
  const status = resultStatus(data);
  const productRequests = getMetricValue(data, 'add_product_requests', 'count');
  const actualTps = durationSeconds > 0 ? productRequests / durationSeconds : 0;
  const successful = getMetricValue(data, 'add_product_success_rate', 'passes');
  const rateLimited = getMetricValue(data, 'add_product_rate_limited', 'count');
  const finishedAt = new Date().toISOString();
  const targetText = scenarioText(scenarioLabel);

  const metrics = {
    status,
    startedAt,
    finishedAt,
    targetText,
    durationText,
    actualTps: formatNumber(actualTps),
    productRequests,
    successful,
    rateLimited,
    successfulTps: durationSeconds > 0 ? formatNumber(successful / durationSeconds) : 'N/D',
    avg: formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'avg')),
    p90: formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'p(90)')),
    p95: formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'p(95)')),
    p99: formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'p(99)')),
    max: formatNumber(getEndpointMetricValue(data, 'http_req_duration', 'max')),
    failedRate: formatPercent(getEndpointMetricValue(data, 'http_req_failed', 'rate')),
    checksRate: formatPercent(getMetricValue(data, 'checks{endpoint:products_add}', 'rate', getMetricValue(data, 'checks', 'rate'))),
    droppedIterations: getMetricValue(data, 'dropped_iterations', 'count'),
    conclusion: businessConclusion(status, scenarioLabel),
  };

  const tpsCard = durationSeconds > 0
    ? `<div class="card"><div class="label">TPS enviados / exitosos</div><div class="value">${metrics.actualTps} / ${metrics.successfulTps}</div></div>`
    : `<div class="card"><div class="label">Tipo de validación</div><div class="value">Smoke</div></div>`;

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Reporte Ejecutivo K6 - ${targetText}</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 40px; color: #1f2937; line-height: 1.5; }
    h1, h2 { color: #0f172a; }
    .badge { display: inline-block; padding: 8px 14px; border-radius: 999px; font-weight: bold; color: white; background: ${status === 'APROBADO' ? '#15803d' : '#b45309'}; }
    .grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin: 24px 0; }
    .card { border: 1px solid #e5e7eb; border-radius: 14px; padding: 16px; background: #f9fafb; }
    .label { font-size: 13px; color: #6b7280; }
    .value { font-size: 24px; font-weight: bold; margin-top: 6px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th, td { border: 1px solid #e5e7eb; padding: 10px; text-align: left; }
    th { background: #f3f4f6; }
    .note { background: #eff6ff; border-left: 5px solid #2563eb; padding: 14px; margin-top: 16px; }
  </style>
</head>
<body>
  <h1>Reporte Ejecutivo de Performance</h1>
  <p><strong>Endpoint evaluado:</strong> POST /products/add</p>
  <p><strong>Escenario:</strong> ${metrics.targetText} durante ${metrics.durationText}.</p>
  <p><strong>Resultado general:</strong> <span class="badge">${metrics.status}</span></p>

  <div class="grid">
    <div class="card"><div class="label">Escenario</div><div class="value">${metrics.targetText}</div></div>
    ${tpsCard}
    <div class="card"><div class="label">Requests enviados</div><div class="value">${metrics.productRequests}</div></div>
    <div class="card"><div class="label">HTTP 429</div><div class="value">${metrics.rateLimited}</div></div>
    <div class="card"><div class="label">P95</div><div class="value">${metrics.p95} ms</div></div>
    <div class="card"><div class="label">Errores HTTP</div><div class="value">${metrics.failedRate}</div></div>
    <div class="card"><div class="label">Iteraciones no ejecutadas</div><div class="value">${metrics.droppedIterations}</div></div>
  </div>

  <h2>Conclusión para negocio</h2>
  <p>${metrics.conclusion}</p>

  <h2>Criterios de aceptación usados</h2>
  <table>
    <tr><th>Criterio</th><th>Resultado</th></tr>
    <tr><td>Tiempo de respuesta P95 menor a 10 segundos</td><td>${metrics.p95} ms</td></tr>
    <tr><td>Ningún request debe superar 10 segundos</td><td>${metrics.max} ms</td></tr>
    <tr><td>${durationSeconds > 0 ? 'Errores HTTP: menos de 1%' : 'Errores HTTP: 0%'}</td><td>${metrics.failedRate}</td></tr>
    <tr><td>${durationSeconds > 0 ? 'Transacciones correctas: más de 95%' : 'Transacciones correctas: 100%'}</td><td>${metrics.successful}/${metrics.productRequests}</td></tr>
    <tr><td>Sin iteraciones perdidas</td><td>${metrics.droppedIterations}</td></tr>
  </table>

  <h2>Detalle técnico resumido</h2>
  <table>
    <tr><th>Métrica</th><th>Valor</th></tr>
    <tr><td>Inicio</td><td>${metrics.startedAt}</td></tr>
    <tr><td>Fin</td><td>${metrics.finishedAt}</td></tr>
    <tr><td>Tiempo promedio</td><td>${metrics.avg} ms</td></tr>
    <tr><td>P90</td><td>${metrics.p90} ms</td></tr>
    <tr><td>P95</td><td>${metrics.p95} ms</td></tr>
    <tr><td>P99</td><td>${metrics.p99} ms</td></tr>
    <tr><td>Máximo</td><td>${metrics.max} ms</td></tr>
  </table>

  <div class="note">
    El JWT se genera una sola vez al inicio del escenario mediante POST /auth/login. Cada request de creación de producto envía un valor único en el campo title.
  </div>
</body>
</html>`;
}
