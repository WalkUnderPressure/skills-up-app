type CypressEnvKey = 'API_URL' | 'auth';

type CypressEnvMap = {
  API_URL: string;
  auth: { username: string; password: string };
};

declare namespace Cypress {
  interface Chainable {
    /**
     * Get a single environment variable with type safety.
     * Only keys declared in CypressEnvKey are allowed.
     */
    env<K extends CypressEnvKey>(key: K): Chainable<CypressEnvMap[K]>;

    /**
     * Get multiple environment variables with type safety.
     */
    env<K extends readonly CypressEnvKey[]>(
      keys: K,
    ): Chainable<{ [P in K[number]]: CypressEnvMap[P] }>;
  }
}
