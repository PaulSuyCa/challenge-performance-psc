export function getEnvConfig() {
  const envName = (__ENV.ENV || 'local').toLowerCase();
  if (!['local', 'qa', 'cert'].includes(envName)) {
    throw new Error('ENV must be local, qa or cert.');
  }
  const baseUrl = (__ENV.BASE_URL || (envName === 'local' ? 'http://127.0.0.1:18080' : '')).replace(/\/+$/, '');
  const isLoopback = /^http:\/\/127\.0\.0\.1:\d+(?:\/[A-Za-z0-9_-]+)*$/.test(baseUrl);
  if (envName === 'local' ? !isLoopback : !/^https:\/\/[a-z0-9.-]+(?::\d+)?(?:\/[A-Za-z0-9_-]+)*$/i.test(baseUrl)) {
    throw new Error('Set BASE_URL explicitly: HTTP loopback for local or HTTPS for QA/CERT.');
  }
  if (/^https:\/\/(?:[a-z0-9-]+\.)*dummyjson\.com(?=[:/]|$)/i.test(baseUrl)) {
    throw new Error('DummyJSON is a historical benchmark, not an executable target.');
  }
  const authUsername = __ENV.AUTH_USERNAME || (isLoopback ? 'fixture-user' : '');
  const authPassword = __ENV.AUTH_PASSWORD || (isLoopback ? 'fixture-password' : '');
  if (!authUsername || !authPassword) {
    throw new Error('Set AUTH_USERNAME and AUTH_PASSWORD for non-local targets.');
  }
  return { envName, baseUrl, authUsername, authPassword };
}
