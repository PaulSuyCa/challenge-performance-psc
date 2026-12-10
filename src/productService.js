import http from 'k6/http';
import { check } from 'k6';
import { Counter, Rate } from 'k6/metrics';
import { getEnvConfig } from '../config/environments.js';
import { buildUniqueProductPayload } from './payload.js';

export const addProductSuccessRate = new Rate('add_product_success_rate');
export const addProductRequests = new Counter('add_product_requests');
export const addProductFailures = new Counter('add_product_failures');
export const addProductRateLimited = new Counter('add_product_rate_limited');

export function addProduct(token, tps) {
  const config = getEnvConfig();
  const product = buildUniqueProductPayload(tps);

  const params = {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    redirects: 0,
    timeout: '10s',
    tags: {
      endpoint: 'products_add',
      env: config.envName,
      tps: String(tps),
    },
  };

  addProductRequests.add(1);

  const response = http.post(
    `${config.baseUrl}/products/add`,
    JSON.stringify(product),
    params
  );

  let body = {};
  try {
    body = response.json() || {};
  } catch (error) {
    body = {};
  }

  const validationsOk = check(
    response,
    {
      'product status is 201': (r) => r.status === 201,
      'product response time is < 10s': (r) => r.timings.duration < 10000,
      'product response has id': () => body.id !== undefined && body.id !== null,
      'product title matches request': () => body.title === product.title,
      'product price matches request': () => Number(body.price) === Number(product.price),
    },
    { endpoint: 'products_add' }
  );

  addProductSuccessRate.add(validationsOk);
  addProductRateLimited.add(response.status === 429 ? 1 : 0);

  if (!validationsOk) {
    addProductFailures.add(1);

    if (__ENV.DEBUG_ERRORS === 'true') {
      console.error(
        JSON.stringify({
          message: 'Falló validación de creación de producto',
          status: response.status,
          durationMs: response.timings.duration,
        })
      );
    }
  }
}
