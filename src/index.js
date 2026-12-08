import Resolver from '@forge/resolver';
import { createModel, listModels } from './modelRegistry.js';

const resolver = new Resolver();

resolver.define('health', () => {
  return { status: 'ok', service: 'verity-forge-functions' };
});

resolver.define('listModels', async ({ payload }) => {
  try {
    return await listModels(payload?.cursor);
  } catch (error) {
    console.error('listModels failed:', error instanceof Error ? error.message : 'Unknown error');
    return { models: [], error: 'Model records could not be loaded. Try again.' };
  }
});

resolver.define('createModel', async ({ payload }) => {
  try {
    return await createModel(payload);
  } catch (error) {
    console.error('createModel failed:', error instanceof Error ? error.message : 'Unknown error');
    return { error: 'The model record could not be saved. Try again.' };
  }
});

export const handler = resolver.getDefinitions();
