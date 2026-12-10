import { getAuthToken } from '../src/auth.js';
import { addProduct } from '../src/productService.js';
import { buildSmokeOptions } from '../src/options.js';
import { buildConsoleSummary, buildHtmlReport, buildSafeSummary, getRunStart } from '../src/reporter.js';

const TEST_NAME = 'POST /products/add - Smoke test';

export const options = buildSmokeOptions(TEST_NAME);

export function setup() {
  const startedAt = new Date().toISOString();
  console.log(`Inicio del escenario: ${TEST_NAME} - ${startedAt}`);
  const token = getAuthToken();

  return {
    token,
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
    'results/summary-smoke.json': buildSafeSummary(data),
    'reports/report-smoke.html': buildHtmlReport(data, 'Smoke test', getRunStart(data), '5 iteraciones', 0),
  };
}
