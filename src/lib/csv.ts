// Matches values starting with OWASP formula triggers (=, +, -, @),
// optionally preceded by whitespace or ASCII control characters, as well as
// leading tab/CR/LF control characters.
// eslint-disable-next-line no-control-regex
const FORMULA_PREFIX = /^[\s\x00-\x1f]*[=+\-@]|^[\t\r\n]/;

/**
 * Escapes a single CSV cell value and neutralizes spreadsheet formula injection
 * (including leading whitespace and control-character prefix bypasses).
 */
export function sanitizeCsvCell(value: string | number | null | undefined): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const neutralized = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;
  const escaped = neutralized.replace(/"/g, '""');
  return `"${escaped}"`;
}

/**
 * Serializes headers and rows into an RFC 4180-compatible CSV string with
 * formula-injection protection applied to every cell.
 */
export function buildCsv(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>,
): string {
  const headerLine = headers.map(sanitizeCsvCell).join(',');
  const dataLines = rows.map((row) => row.map(sanitizeCsvCell).join(','));
  return [headerLine, ...dataLines].join('\n');
}
