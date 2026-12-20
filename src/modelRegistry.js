import { randomUUID } from 'node:crypto';
import { kvs, WhereConditions } from '@forge/kvs';

const MODEL_KEY_PREFIX = 'model:';
const PAGE_SIZE = 50;
const MAX_MODELS = 100;
const DEPLOYMENT_STAGES = new Set(['Unspecified', 'Development', 'Staging', 'Production', 'Retired']);

function cleanText(value, field, maxLength, required = false) {
  if (typeof value !== 'string') {
    return { value: '', error: required ? `${field} is required.` : undefined };
  }
  const text = value.trim();
  if (required && !text) return { value: '', error: `${field} is required.` };
  if (text.length > maxLength) return { value: '', error: `${field} must be ${maxLength} characters or fewer.` };
  return { value: text };
}

export async function listModels(cursor) {
  let query = kvs.query()
    .where('key', WhereConditions.beginsWith(MODEL_KEY_PREFIX))
    .limit(PAGE_SIZE);

  if (typeof cursor === 'string' && cursor.length > 0 && cursor.length <= 2048) {
    query = query.cursor(cursor);
  }

  const page = await query.getMany();
  return {
    models: page.results.map(({ value }) => value).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    nextCursor: page.nextCursor,
  };
}

export async function createModel(payload) {
  if (!payload || typeof payload !== 'object') return { error: 'Enter the model details.' };

  const name = cleanText(payload.name, 'Model name', 120, true);
  const provider = cleanText(payload.provider, 'Provider', 120, true);
  const version = cleanText(payload.version, 'Version', 80, true);
  const purpose = cleanText(payload.purpose, 'Business purpose', 500, true);
  const owner = cleanText(payload.owner, 'Owner or team', 120);
  const validationError = [name, provider, version, purpose, owner].find((field) => field.error)?.error;
  if (validationError) return { error: validationError };

  const existing = await kvs.query()
    .where('key', WhereConditions.beginsWith(MODEL_KEY_PREFIX))
    .limit(MAX_MODELS)
    .getMany();
  if (existing.results.length >= MAX_MODELS) {
    return { error: `The registry holds up to ${MAX_MODELS} models.` };
  }

  const deploymentStage = DEPLOYMENT_STAGES.has(payload.deploymentStage)
    ? payload.deploymentStage
    : 'Unspecified';
  const model = {
    id: randomUUID(),
    name: name.value,
    provider: provider.value,
    version: version.value,
    purpose: purpose.value,
    owner: owner.value,
    deploymentStage,
    createdAt: new Date().toISOString(),
  };

  await kvs.set(`${MODEL_KEY_PREFIX}${model.id}`, model);
  return { model };
}
