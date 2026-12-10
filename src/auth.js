import http from 'k6/http';
import { check, fail } from 'k6';
import { getEnvConfig } from '../config/environments.js';

export function getAuthToken() {
  const config = getEnvConfig();
  const url = `${config.baseUrl}/auth/login`;

  const payload = JSON.stringify({
    username: config.authUsername,
    password: config.authPassword,
    expiresInMins: 30,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
    },
    redirects: 0,
    timeout: '10s',
    tags: {
      endpoint: 'auth_login',
      env: config.envName,
    },
  };

  const response = http.post(url, payload, params);

  const token = getTokenFromResponse(response);
  const loginOk = check(
    response,
    {
      'auth status is 200': (r) => r.status === 200,
      'auth response has token': () => typeof token === 'string' && token.length > 0,
    },
    { endpoint: 'auth_login' }
  );

  if (!loginOk) {
    fail(`No se pudo generar el JWT. Status: ${response.status}`);
  }

  return token;
}

function getTokenFromResponse(response) {
  try {
    const body = response.json();
    return body.accessToken || body.token || '';
  } catch (error) {
    return '';
  }
}
