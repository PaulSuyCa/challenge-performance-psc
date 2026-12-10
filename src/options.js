export function buildSmokeOptions(testName) {
  return {
    scenarios: {
      add_product_smoke: {
        executor: 'shared-iterations',
        vus: 1,
        iterations: 5,
        maxDuration: '30s',
        gracefulStop: '5s',
        exec: 'smokeScenario',
        tags: {
          test_name: testName,
          endpoint: 'products_add',
          test_type: 'smoke',
        },
      },
    },
    thresholds: {
      'http_req_duration{endpoint:products_add}': ['p(95)<10000', 'max<10000'],
      'http_req_failed{endpoint:products_add}': ['rate==0'],
      'checks{endpoint:products_add}': ['rate==1'],
      add_product_success_rate: ['rate==1'],
      add_product_requests: ['count==5'],
      dropped_iterations: ['count==0'],
    },
    summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
  };
}

export function buildOptions(tps, testName) {
  const isHighLoad = Number(tps) >= 100;

  return {
    scenarios: {
      add_product_constant_tps: {
        executor: 'constant-arrival-rate',
        rate: tps,
        timeUnit: '1s',
        duration: '1m',
        preAllocatedVUs: isHighLoad ? 120 : 60,
        maxVUs: isHighLoad ? 300 : 150,
        gracefulStop: '10s',
        tags: {
          test_name: testName,
          endpoint: 'products_add',
          tps: String(tps),
          test_type: 'load',
        },
      },
    },
    thresholds: {
      'http_req_duration{endpoint:products_add}': ['p(95)<10000', 'max<10000'],
      'http_req_failed{endpoint:products_add}': ['rate<0.01'],
      add_product_success_rate: ['rate>0.95'],
      add_product_requests: [`count>=${tps * 60}`],
      dropped_iterations: ['count==0'],
    },
    summaryTrendStats: ['avg', 'min', 'med', 'p(90)', 'p(95)', 'p(99)', 'max'],
  };
}
