export function csvCell(value: unknown): string {
  const text = String(value ?? '');
  // Spreadsheet formula injection also affects values beginning with whitespace/control characters.
  const safe = /^[\s]*[=+@-]/.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}
export function downloadCSV(name: string, rows: Record<string, unknown>[]) {
  if (!rows.length) throw new Error('Không có dữ liệu để xuất');
  const keys = Object.keys(rows[0]);
  const blob = new Blob(
    [
      '\uFEFF' +
        [
          keys.map(csvCell).join(','),
          ...rows.map((row) => keys.map((key) => csvCell(row[key])).join(',')),
        ].join('\r\n'),
    ],
    { type: 'text/csv;charset=utf-8' },
  );
  const url = URL.createObjectURL(blob),
    link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  URL.revokeObjectURL(url);
}
