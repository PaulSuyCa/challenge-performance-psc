import { getAuthToken } from '../src/auth.js';
import { addProduct } from '../src/productService.js';
import { buildOptions } from '../src/options.js';
import { buildConsoleSummary, buildHtmlReport } from '../src/reporter.js';

const TPS = 50;
const TEST_NAME = 'POST /products/add - 50 TPS - 1 minuto';
let startedAt = new Date().toISOString();

export const options = buildOptions(TPS, TEST_NAME);

export function setup() {
  startedAt = new Date().toISOString();
  console.log(`Inicio del escenario: ${TEST_NAME} - ${startedAt}`);
  const token = getAuthToken();

  return {
    token,
    startedAt,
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
    'results/summary-50tps.json': JSON.stringify(data, null, 2),
    'reports/report-50tps.html': buildHtmlReport(data, TPS, startedAt),
  };
}
