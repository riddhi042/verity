import Resolver from '@forge/resolver';

const resolver = new Resolver();

resolver.define('health', () => {
  return { status: 'ok', service: 'verity-forge-functions' };
});

export const handler = resolver.getDefinitions();
