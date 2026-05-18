export const environments = {
  qa: {
    baseUrl: 'https://dummyjson.com',
    authUsername: 'emilys',
    authPassword: 'emilyspass',
  },
  cert: {
    baseUrl: 'https://dummyjson.com',
    authUsername: 'emilys',
    authPassword: 'emilyspass',
  },
};

export function getEnvConfig() {
  const envName = (__ENV.ENV || 'qa').toLowerCase();
  const selected = environments[envName] || environments.qa;

  return {
    envName,
    baseUrl: __ENV.BASE_URL || selected.baseUrl,
    authUsername: __ENV.AUTH_USERNAME || selected.authUsername,
    authPassword: __ENV.AUTH_PASSWORD || selected.authPassword,
  };
}
