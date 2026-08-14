const formulaPrefix = /^[\s\u0000-\u001f]*[=+\-@]/;
export function safeSpreadsheetText(value: string): string { return formulaPrefix.test(value) ? `'${value}` : value; }
export function csvCell(value: string): string { const safe = safeSpreadsheetText(value); return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe; }
export function encodeCsv(headers: readonly string[], rows: readonly (readonly string[])[], bom = false): Uint8Array {
  const csv = [headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n") + "\r\n";
  const body = new TextEncoder().encode(csv); if (!bom) return body;
  const result = new Uint8Array(body.length + 3); result.set([0xef, 0xbb, 0xbf]); result.set(body, 3); return result;
}
