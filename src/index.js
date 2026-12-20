import Resolver from '@forge/resolver';
import { createModel, listModels } from './modelRegistry.js';
import {
  addModelEvidence,
  clearSampleWorkspace,
  createModelConcern,
  getGovernanceAttention,
  getRovoGovernanceAttention,
  listModelConcerns,
  listModelEvidence,
  loadSampleWorkspace,
  removeModelEvidence,
  resolveModelConcern,
} from './governance.js';

const resolver = new Resolver();

function errorMessage(error, fallback) {
  return error instanceof Error ? error.message : fallback;
}

resolver.define('health', () => {
  return { status: 'ok', service: 'verity-forge-functions' };
});

resolver.define('listModels', async ({ payload }) => {
  try {
    return await listModels(payload?.cursor);
  } catch (error) {
    console.error('listModels failed:', errorMessage(error, 'Unknown error'));
    return { models: [], error: 'Model records could not be loaded. Try again.' };
  }
});

resolver.define('createModel', async ({ payload }) => {
  try {
    return await createModel(payload);
  } catch (error) {
    console.error('createModel failed:', errorMessage(error, 'Unknown error'));
    return { error: 'The model record could not be saved. Try again.' };
  }
});

resolver.define('getGovernanceAttention', async () => {
  try {
    return await getGovernanceAttention();
  } catch (error) {
    console.error('getGovernanceAttention failed:', errorMessage(error, 'Unknown error'));
    return { error: 'Governance records could not be loaded.' };
  }
});

resolver.define('listModelEvidence', async ({ payload }) => {
  try {
    return { evidence: await listModelEvidence(payload?.modelId) };
  } catch (error) {
    console.error('listModelEvidence failed:', errorMessage(error, 'Unknown error'));
    return { error: errorMessage(error, 'Evidence could not be loaded.') };
  }
});

resolver.define('addModelEvidence', async ({ payload }) => {
  try {
    return await addModelEvidence(payload);
  } catch (error) {
    console.error('addModelEvidence failed:', errorMessage(error, 'Unknown error'));
    return { error: errorMessage(error, 'Evidence could not be saved.') };
  }
});

resolver.define('removeModelEvidence', async ({ payload }) => {
  try {
    return await removeModelEvidence(payload);
  } catch (error) {
    console.error('removeModelEvidence failed:', errorMessage(error, 'Unknown error'));
    return { error: errorMessage(error, 'Evidence could not be removed.') };
  }
});

resolver.define('listModelConcerns', async ({ payload }) => {
  try {
    return { concerns: await listModelConcerns(payload?.modelId) };
  } catch (error) {
    console.error('listModelConcerns failed:', errorMessage(error, 'Unknown error'));
    return { error: errorMessage(error, 'Concerns could not be loaded.') };
  }
});

resolver.define('createModelConcern', async ({ payload }) => {
  try {
    return await createModelConcern(payload);
  } catch (error) {
    console.error('createModelConcern failed:', errorMessage(error, 'Unknown error'));
    return { error: errorMessage(error, 'The Jira concern could not be created.') };
  }
});

resolver.define('resolveModelConcern', async ({ payload }) => {
  try {
    return await resolveModelConcern(payload);
  } catch (error) {
    console.error('resolveModelConcern failed:', errorMessage(error, 'Unknown error'));
    return { error: errorMessage(error, 'The concern could not be updated.') };
  }
});

resolver.define('loadSampleWorkspace', async () => {
  try {
    return await loadSampleWorkspace();
  } catch (error) {
    console.error('loadSampleWorkspace failed:', errorMessage(error, 'Unknown error'));
    return { error: 'The sample records could not be added. Try again.' };
  }
});

resolver.define('clearSampleWorkspace', async () => {
  try {
    return await clearSampleWorkspace();
  } catch (error) {
    console.error('clearSampleWorkspace failed:', errorMessage(error, 'Unknown error'));
    return { error: 'The sample records could not be removed. Try again.' };
  }
});

export async function governanceAttentionAction(payload, context) {
  try {
    return await getRovoGovernanceAttention(context);
  } catch (error) {
    console.error('Rovo governance action failed:', errorMessage(error, 'Unknown error'));
    return { error: 'Verity could not read its governance records for this site.' };
  }
}

export const handler = resolver.getDefinitions();
