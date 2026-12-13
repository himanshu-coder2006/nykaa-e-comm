/**
 * Minimal, dependency-free CSV helpers shared by every backend module.
 *
 *   parseCsv(text)               -> [ { <header>: <value>, ... }, ... ]
 *   parseCsvRows(text)           -> [ [cell, ...], ... ]   (raw rows)
 *   toCsv(rows, columns)         -> 'a,b\r\n1,2\r\n'
 *
 * `parseCsv` uses the FIRST row as the header row, trims surrounding
 * whitespace from headers/cells, skips fully-empty lines, honours RFC-4180
 * quoting (`""` escapes a quote; quoted fields may contain commas, CR/LF and
 * the file may use CRLF or LF line endings) and strips a UTF-8 BOM.
 * Cells without a matching header (short rows) default to '' and extra cells
 * beyond the header count are ignored, so ragged input never throws.
 *
 * `toCsv` escapes any cell containing a comma, quote, CR or LF by wrapping it
 * in quotes and doubling embedded quotes; objects/dates are serialised
 * deterministically. Columns accept either a plain key string or
 * `{ key, label }` where `label` overrides the header text.
 */

const DELIMITER = ',';

/** Parse raw rows (array of string cells) honouring RFC-4180 quoting. */
function parseCsvRows(text) {
  if (typeof text !== 'string' || text.length === 0) return [];
  let src = text;
  if (src.charCodeAt(0) === 0xfeff) src = src.slice(1); // strip BOM

  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  let started = false; // has the current row seen any character?

  const endCell = () => { row.push(cell); cell = ''; };
  const endRow = () => { endCell(); rows.push(row); row = []; started = false; };

  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    started = true;

    if (inQuotes) {
      if (c === '"') {
        if (src[i + 1] === '"') { cell += '"'; i += 1; } else { inQuotes = false; }
      } else {
        cell += c;
      }
      continue;
    }

    if (c === '"' && cell === '') {
      inQuotes = true;
      continue;
    }
    if (c === DELIMITER) { endCell(); continue; }
    if (c === '\r') {
      if (src[i + 1] === '\n') i += 1;
      endRow();
      continue;
    }
    if (c === '\n') { endRow(); continue; }
    cell += c;
  }

  // An unterminated final quote is tolerated: whatever was read is kept.
  if (started || cell !== '' || row.length > 0) endRow();

  return rows;
}

/** Parse CSV text into an array of plain objects keyed by the header row. */
function parseCsv(text) {
  const rows = parseCsvRows(text).filter((r) => r.some((c) => c.trim() !== ''));
  if (rows.length === 0) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cells) => {
    const obj = {};
    for (let i = 0; i < headers.length; i += 1) {
      if (!headers[i]) continue;
      obj[headers[i]] = (cells[i] !== undefined ? cells[i] : '').trim();
    }
    return obj;
  });
}

const escapeCell = (value) => {
  if (value === null || value === undefined) return '';
  let s;
  if (value instanceof Date) s = value.toISOString();
  else if (typeof value === 'object') s = JSON.stringify(value);
  else s = String(value);
  if (/[",\r\n]/.test(s)) s = `"${s.replace(/"/g, '""')}"`;
  return s;
};

/**
 * Serialise rows to CSV (CRLF line endings, trailing CRLF).
 * @param {object[]} rows
 * @param {Array<string|{key:string,label?:string}>} columns
 */
function toCsv(rows, columns) {
  const cols = columns.map((c) => (typeof c === 'string' ? { key: c, label: c } : c));
  const out = [cols.map((c) => escapeCell(c.label !== undefined && c.label !== null ? c.label : c.key)).join(DELIMITER)];
  for (const row of rows || []) {
    out.push(cols.map((c) => escapeCell(row ? row[c.key] : '')).join(DELIMITER));
  }
  return `${out.join('\r\n')}\r\n`;
}

module.exports = { parseCsv, parseCsvRows, toCsv, escapeCell };
