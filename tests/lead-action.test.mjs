import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL('../src/' + path, import.meta.url), 'utf8');

test('submitLead checks the honeypot before the rate limit and before any write', async () => {
  const source = await read('lib/actions/lead.ts');
  const honeypot = source.indexOf('website');
  const limit = source.indexOf("checkRateLimit('lead')");
  const insert = source.indexOf('.insert(');
  assert.ok(honeypot > -1 && limit > -1 && insert > -1);
  assert.ok(honeypot < limit && limit < insert);
  assert.match(source, /ok: true/);
});

test('the lead insert uses the anon public client and never selects afterwards', async () => {
  const source = await read('lib/actions/lead.ts');
  assert.match(source, /getPublicClient[(]/);
  assert.doesNotMatch(source, /getServerClient/);
  const afterInsert = source.slice(source.indexOf('.insert('));
  const statement = afterInsert.slice(0, afterInsert.indexOf(';'));
  assert.ok(!statement.includes('.select('));
});

test('utm fields and the resolved template id are stored', async () => {
  const source = await read('lib/actions/lead.ts');
  for (const column of ['utm_source', 'utm_medium', 'utm_campaign', 'template_id']) assert.ok(source.includes(column), column);
});

test('the rate limiter uses the wedding binding and the four scopes', async () => {
  const source = await read('lib/rate-limit.ts');
  assert.match(source, /WEDDING_RATE_LIMITER/);
  for (const scope of ['lead', 'login', 'view', 'like']) assert.ok(source.includes("'" + scope + "'"), scope);
});

test('the form is accessible and reads the template and utm parameters', async () => {
  const source = await read('components/site/LeadForm.tsx');
  assert.match(source, /htmlFor=/);
  assert.match(source, /role="alert"/);
  assert.match(source, /consent/);
  assert.match(source, /utm_source/);
  assert.match(source, /searchParams/);
  assert.match(source, /disabled=[{]pending/);
  assert.match(source, /NEXT_PUBLIC_WEDDING_TURNSTILE_SITE_KEY/);
});
