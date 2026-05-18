import { getAuthToken } from '../src/auth.js';
import { addProduct } from '../src/productService.js';
import { buildSmokeOptions } from '../src/options.js';
import { buildConsoleSummary, buildHtmlReport } from '../src/reporter.js';

const TEST_NAME = 'POST /products/add - Smoke test';
let startedAt = new Date().toISOString();

export const options = buildSmokeOptions(TEST_NAME);

export function setup() {
  startedAt = new Date().toISOString();
  console.log(`Inicio del escenario: ${TEST_NAME} - ${startedAt}`);
  const token = getAuthToken();

  return {
    token,
    startedAt,
  };
}

export function smokeScenario(data) {
  addProduct(data.token, 'smoke');
}

export function teardown() {
  console.log(`Finalización del escenario: ${TEST_NAME} - ${new Date().toISOString()}`);
}

export function handleSummary(data) {
  return {
    stdout: buildConsoleSummary(data, 'Smoke test', 0),
    'results/summary-smoke.json': JSON.stringify(data, null, 2),
    'reports/report-smoke.html': buildHtmlReport(data, 'Smoke test', startedAt, '5 iteraciones', 0),
  };
}
