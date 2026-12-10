import { getAuthToken } from '../src/auth.js';
import { addProduct } from '../src/productService.js';
import { buildOptions } from '../src/options.js';
import { buildConsoleSummary, buildHtmlReport, buildSafeSummary, getRunStart } from '../src/reporter.js';

const TPS = 100;
const TEST_NAME = 'POST /products/add - 100 TPS - 1 minuto';

export const options = buildOptions(TPS, TEST_NAME);

export function setup() {
  const startedAt = new Date().toISOString();
  console.log(`Inicio del escenario: ${TEST_NAME} - ${startedAt}`);
  const token = getAuthToken();

  return {
    token,
  };
}

export default function (data) {
  addProduct(data.token, TPS);
}

export function teardown() {
  console.log(`Finalización del escenario: ${TEST_NAME} - ${new Date().toISOString()}`);
}

export function handleSummary(data) {
  return {
    stdout: buildConsoleSummary(data, TPS),
    'results/summary-100tps.json': buildSafeSummary(data),
    'reports/report-100tps.html': buildHtmlReport(data, TPS, getRunStart(data)),
  };
}
