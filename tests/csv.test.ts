import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeCell, toCsv } from '../src/lib/csv.ts';

test('formula-leading cells get an apostrophe prefix', () => {
  for (const lead of ['=', '+', '-', '@']) assert.equal(escapeCell(lead + 'SUM(A1)'), "'" + lead + 'SUM(A1)');
});

test('cells with a comma are quoted', () => {
  assert.equal(escapeCell('a,b'), '"a,b"');
});

test('quotes are doubled and the cell is quoted', () => {
  assert.equal(escapeCell('say "hi"'), '"say ""hi"""');
});

test('cells with a newline are quoted', () => {
  assert.equal(escapeCell('a' + String.fromCharCode(10) + 'b'), '"a' + String.fromCharCode(10) + 'b"');
});

test('plain text is left alone', () => {
  assert.equal(escapeCell('Nguyễn Văn Ấm'), 'Nguyễn Văn Ấm');
});

test('toCsv starts with a UTF-8 BOM and keeps diacritics', () => {
  const csv = toCsv([['Tên', 'Nguyễn Văn Ấm']]);
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.ok(csv.includes('Nguyễn Văn Ấm'));
});

test('toCsv joins rows with CRLF', () => {
  const csv = toCsv([['a'], ['b']]);
  assert.ok(csv.includes('a' + String.fromCharCode(13, 10) + 'b'));
});
