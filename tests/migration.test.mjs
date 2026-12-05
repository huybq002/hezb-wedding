import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

// No backslash escapes on purpose: character classes keep these patterns safe to write through any shell.
const sql = await readFile(new URL('../../supabase/migrations/0005_wedding.sql', import.meta.url), 'utf8');
const tables = ['wedding_settings', 'wedding_categories', 'wedding_templates', 'wedding_sections', 'wedding_items', 'wedding_nav_links', 'wedding_leads'];
const re = (source) => new RegExp(source);

test('every wedding table exists with row level security', () => {
  for (const table of tables) {
    assert.match(sql, re('create table public[.]' + table + '[ (]'), table);
    assert.match(sql, re('alter table public[.]' + table + ' enable row level security'), table);
  }
});

test('leads allow anonymous insert but never anonymous select', () => {
  assert.match(sql, re('create policy wedding_leads_public_insert on public[.]wedding_leads[^;]*for insert to anon, authenticated'));
  assert.doesNotMatch(sql, re('wedding_leads[^;]*for select to anon'));
  assert.doesNotMatch(sql, re('grant select on[^;]*wedding_leads[^;]*to anon'));
});

test('public reads are limited to published rows and admin writes use is_admin()', () => {
  assert.match(sql, re('wedding_templates_public_read[^;]*is_published = true'));
  assert.match(sql, re('wedding_items_public_read[^;]*is_published = true'));
  assert.match(sql, re('wedding_sections_public_read[^;]*enabled = true'));
  for (const table of tables) assert.match(sql, re(table + '_admin_all on public[.]' + table + '[^;]*public[.]is_admin[(][)]'), table);
});

test('templates need at least one document and cap their size', () => {
  assert.match(sql, re('html_portrait is not null or html_landscape is not null'));
  assert.match(sql, re('length[(]html_portrait[)] <= 512000'));
  assert.match(sql, re('length[(]html_landscape[)] <= 512000'));
});

test('media bucket and counter functions are locked down', () => {
  assert.match(sql, /'wedding-media'/);
  assert.match(sql, /5242880/);
  for (const fn of ['wedding_track_view', 'wedding_toggle_like']) {
    assert.match(sql, re('function public[.]' + fn + '[^$]*security definer[^$]*set search_path = public'), fn);
  }
  assert.match(sql, re('p_delta in [(]-1, 1[)]'));
});
