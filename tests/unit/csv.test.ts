import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildCsv, sanitizeCsvCell } from '../../src/lib/csv.ts';

describe('sanitizeCsvCell', () => {
  it('quotes standard text and numbers', () => {
    assert.equal(sanitizeCsvCell('Colombo 07'), '"Colombo 07"');
    assert.equal(sanitizeCsvCell(45000000), '"45000000"');
  });

  it('handles null and undefined as empty quoted strings', () => {
    assert.equal(sanitizeCsvCell(null), '""');
    assert.equal(sanitizeCsvCell(undefined), '""');
  });

  it('escapes embedded double quotes and preserves commas/newlines safely', () => {
    assert.equal(sanitizeCsvCell('Luxury "Sky" Villa, Colombo 03'), '"Luxury ""Sky"" Villa, Colombo 03"');
    assert.equal(sanitizeCsvCell('Line 1\nLine 2'), '"Line 1\nLine 2"');
  });

  it('neutralizes direct spreadsheet formula prefixes', () => {
    assert.equal(sanitizeCsvCell('=CMD("calc")'), '"\'=CMD(""calc"")"');
    assert.equal(sanitizeCsvCell('+1+1'), '"\'+1+1"');
    assert.equal(sanitizeCsvCell('-2+3'), '"\'-2+3"');
    assert.equal(sanitizeCsvCell('@SUM(A1:A2)'), '"\'@SUM(A1:A2)"');
  });

  it('neutralizes leading whitespace and control-character formula bypasses', () => {
    assert.equal(sanitizeCsvCell('  =CMD("calc")'), '"\'  =CMD(""calc"")"');
    assert.equal(sanitizeCsvCell('\t=1+1'), '"\'\t=1+1"');
    assert.equal(sanitizeCsvCell('\r\n+1+1'), '"\'\r\n+1+1"');
    assert.equal(sanitizeCsvCell('\n@SUM(A1:A2)'), '"\'\n@SUM(A1:A2)"');
    assert.equal(sanitizeCsvCell('\x00=1+1'), '"\'\x00=1+1"');
  });
});

describe('buildCsv', () => {
  it('builds a multi-row CSV with sanitized headers and rows', () => {
    const csv = buildCsv(
      ['Name', 'Phone', 'Message'],
      [
        ['Nimal, Perera', '+94771234567', '=HYPERLINK("http://evil.test","Click")'],
        ['Asha', null, 'Interested in "Cinnamon" Tower'],
      ],
    );

    assert.equal(
      csv,
      [
        '"Name","Phone","Message"',
        '"Nimal, Perera","\'+94771234567","\'=HYPERLINK(""http://evil.test"",""Click"")"',
        '"Asha","","Interested in ""Cinnamon"" Tower"',
      ].join('\n'),
    );
  });
});
