export function notify(message: string) {
  window.alert(message);
}

export function downloadText(filename: string, content: string, type = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

type CsvColumn<T> = {
  header: string;
  value: keyof T | string | ((row: T) => unknown);
};

export function toCsv<T extends Record<string, unknown>>(rows: T[], columns?: CsvColumn<T>[]) {
  if (rows.length === 0) return '';
  const separator = ';';
  const headers = columns?.map((column) => column.header) || Object.keys(rows[0]);
  const escape = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const getValue = (row: T, column: CsvColumn<T> | string) => {
    if (typeof column === 'string') return row[column];
    return typeof column.value === 'function' ? column.value(row) : row[column.value];
  };
  const body = rows.map((row) => (columns || headers).map((column) => escape(getValue(row, column))).join(separator));
  return [headers.join(separator), ...body].join('\n');
}

export function downloadCsv<T extends Record<string, unknown>>(filename: string, rows: T[], columns?: CsvColumn<T>[]) {
  downloadText(filename, `\uFEFF${toCsv(rows, columns)}`, 'text/csv;charset=utf-8');
}

export function printHtml(title: string, body: string) {
  const popup = window.open('', '_blank', 'width=900,height=700');
  if (!popup) {
    notify('El navegador bloqueó la ventana de impresión. Permite ventanas emergentes e inténtalo otra vez.');
    return;
  }

  popup.document.write(`
    <!doctype html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: Arial, sans-serif; color: #1A1A1A; padding: 32px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border-bottom: 1px solid #E9ECEF; padding: 10px; text-align: left; }
          h1 { margin-bottom: 4px; }
          .muted { color: #6C757D; }
          .total { font-size: 22px; font-weight: 700; text-align: right; margin-top: 20px; }
        </style>
      </head>
      <body>${body}</body>
    </html>
  `);
  popup.document.close();
  popup.focus();
  popup.print();
}
