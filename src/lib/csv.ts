const LF = String.fromCharCode(10);
const CR = String.fromCharCode(13);
const BOM = String.fromCharCode(0xfeff);
const formulaLead = ['=', '+', '-', '@', String.fromCharCode(9), CR];

/** Neutralises spreadsheet formulas and quotes cells that contain separators. */
export function escapeCell(value: string): string {
  let cell = value;
  if (cell.length > 0 && formulaLead.includes(cell[0])) cell = `'${cell}`;
  if (cell.includes(',') || cell.includes('"') || cell.includes(LF) || cell.includes(CR)) cell = `"${cell.split('"').join('""')}"`;
  return cell;
}

/** UTF-8 CSV with a BOM so Excel keeps Vietnamese diacritics. */
export function toCsv(rows: string[][]): string {
  return BOM + rows.map((row) => row.map(escapeCell).join(',')).join(CR + LF);
}
