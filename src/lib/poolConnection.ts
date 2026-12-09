export type AppEnv = 'local' | 'staging' | 'production';

const VITE_ENV = (import.meta as { env?: { VITE_APP_ENV?: string; DEV?: boolean } }).env;

/**
 * Which deployment this bundle was built for, from the build-time VITE_APP_ENV.
 * Unset means a dev server (local) or an untagged build, which falls back to staging
 */
export const APP_ENV: AppEnv = ((): AppEnv => {
  const env = VITE_ENV?.VITE_APP_ENV;
  if (env === 'local' || env === 'staging' || env === 'production') return env;
  return VITE_ENV?.DEV ? 'local' : 'staging';
})();

/**
  * The pool URL to connect to, which varies by environment.
 */
const POOL_URL_BY_ENV: Record<AppEnv, string> = {
  local: 'stratum+tcp://127.0.0.1:32768',
  staging: 'stratum+tcp://staging-pool-one.dmnd.work:32768',
  production: 'stratum+tcp://fpps-backup-s.dmnd.work:32772',
};

export const POOL_URL = POOL_URL_BY_ENV[APP_ENV];

export const POOL_ENDPOINTS = [
  { label: 'SV1 Pool URL', value: POOL_URL, hint: "Point your miner's pool / stratum URL here." },
  { label: 'SV2 Mining', value: 'mining.dmnd.work:20000' },
  { label: 'SV2 JD', value: 'mining.dmnd.work:20001' },
];

/**
 * The pool's authority public key, which Stratum V2 software checks the pool against.
 */
const POOL_AUTH_PUB_KEY_BY_ENV: Record<AppEnv, string> = {
  local: '9auqWEzQDVyd2oe1JVGFLMLHZtCo2FFqZwtKA5gd9xbuEu7PH72',
  staging: '9auqWEzQDVyd2oe1JVGFLMLHZtCo2FFqZwtKA5gd9xbuEu7PH72',
  production: '9c44K6QVizyPWb9xfeqhckFRosxWwB3EfytGa4CfTdD526qb2QV',
};

export const POOL_AUTH_PUB_KEY = POOL_AUTH_PUB_KEY_BY_ENV[APP_ENV];

/** The miner username on DMND is free-form, so this is guidance, not a value. */
export const POOL_USERNAME_HINT = 'Any value or leave empty';

/**
 * The setup tutorial / learning resource. Empty until DMND provides a real URL, so
 * every caller renders the prompt without a link rather than pointing at a page that
 * would not resolve. Fill this in once the URL exists and the links light up.
 */
export const SETUP_TUTORIAL_URL = '';
