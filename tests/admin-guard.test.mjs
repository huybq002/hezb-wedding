import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const read = (path) => readFile(new URL('../src/' + path, import.meta.url), 'utf8');

test('every exported function in actions/leads.ts starts with requireAdmin()', async () => {
  const source = await read('lib/actions/leads.ts');
  const parts = source.split('export async function ').slice(1);
  assert.ok(parts.length >= 3);
  for (const part of parts) {
    const body = part.slice(part.indexOf(String.fromCharCode(10)) + 1).trimStart();
    assert.ok(body.startsWith('if (!(await requireAdmin()))'), part.slice(0, 40));
  }
});

test('mutations revalidate the admin paths', async () => {
  const source = await read('lib/actions/leads.ts');
  assert.ok((source.match(/revalidatePath[(]/g) ?? []).length >= 2);
});

test('middleware guards /admin and exempts only the login page', async () => {
  const source = await read('middleware.ts');
  assert.match(source, /startsWith[(]'[/]admin'[)]/);
  assert.match(source, /ADMIN_LOGIN_PATH = '[/]admin[/]login'/);
  assert.equal((source.match(/=== ADMIN_LOGIN_PATH/g) ?? []).length, 1);
});

test('login is rate limited before anything else', async () => {
  const source = await read('lib/actions/auth.ts');
  const body = source.slice(source.indexOf('export async function loginAdmin'));
  assert.ok(body.indexOf("checkRateLimit('login')") > -1);
  assert.ok(body.indexOf("checkRateLimit('login')") < body.indexOf('signInWithPassword'));
});

test('the protected layout redirects non-admins to the login page', async () => {
  const source = await read('app/admin/(protected)/layout.tsx');
  assert.match(source, /requireAdmin[(][)]/);
  assert.match(source, /redirect[(]'[/]admin[/]login'[)]/);
});
