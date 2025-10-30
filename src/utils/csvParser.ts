import { Transaction, NonNegotiable, Priority } from '../types';

interface CSVRow {
  [key: string]: string;
}

export function parseCSV(csvText: string): CSVRow[] {
  const lines = csvText.trim().split('\n');
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/['"]/g, ''));
  const rows: CSVRow[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    if (values.length === headers.length) {
      const row: CSVRow = {};
      headers.forEach((header, index) => {
        row[header] = values[index].trim().replace(/^["']|["']$/g, '');
      });
      rows.push(row);
    }
  }

  return rows;
}

function parseCSVLine(line: string): string[] {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];

    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result;
}

function parseAmount(value: string): number {
  if (!value) return 0;

  let cleaned = value.replace(/[$,\s]/g, '');

  if (cleaned.startsWith('(') && cleaned.endsWith(')')) {
    cleaned = '-' + cleaned.slice(1, -1);
  }

  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

function detectColumn(headers: string[], patterns: string[]): string | null {
  for (const header of headers) {
    const normalizedHeader = header.toLowerCase().replace(/[^a-z0-9]/g, '');
    for (const pattern of patterns) {
      if (normalizedHeader.includes(pattern.replace(/[^a-z0-9]/g, ''))) {
        return header;
      }
    }
  }
  return null;
}

function findNumericColumns(rows: CSVRow[], headers: string[]): string[] {
  const numericColumns: string[] = [];

  for (const header of headers) {
    let numericCount = 0;
    let totalCount = 0;

    for (let i = 0; i < Math.min(rows.length, 10); i++) {
      const value = rows[i][header];
      if (value && value.trim()) {
        totalCount++;
        const cleaned = value.replace(/[$,\s()]/g, '');
        if (!isNaN(parseFloat(cleaned))) {
          numericCount++;
        }
      }
    }

    if (totalCount > 0 && numericCount / totalCount > 0.8) {
      numericColumns.push(header);
    }
  }

  return numericColumns;
}

export function normalizeTransactions(
  rows: CSVRow[],
  nonNegotiables: NonNegotiable[]
): Transaction[] {
  if (rows.length === 0) return [];

  const headers = Object.keys(rows[0]);
  const transactions: Transaction[] = [];

  const dateColumn = detectColumn(headers, [
    'date',
    'trans date',
    'transaction date',
    'posted date',
    'post date',
    'posting date',
  ]);

  const descriptionColumn = detectColumn(headers, [
    'description',
    'desc',
    'memo',
    'payee',
    'vendor',
    'merchant',
    'name',
    'transaction',
  ]);

  const categoryColumn = detectColumn(headers, [
    'category',
    'type',
    'class',
    'classification',
  ]);

  let amountColumn = detectColumn(headers, [
    'amount',
    'total',
    'sum',
    'value',
    'transaction amount',
  ]);

  const debitColumn = detectColumn(headers, [
    'debit',
    'withdrawal',
    'withdrawals',
    'charge',
    'spent',
    'payment',
  ]);

  const creditColumn = detectColumn(headers, [
    'credit',
    'deposit',
    'deposits',
    'income',
    'received',
  ]);

  if (!amountColumn && !debitColumn && !creditColumn) {
    const numericColumns = findNumericColumns(rows, headers);
    if (numericColumns.length > 0) {
      amountColumn = numericColumns[0];
    }
  }

  for (const row of rows) {
    let amount = 0;

    if (amountColumn && row[amountColumn]) {
      amount = parseAmount(row[amountColumn]);
    } else if (debitColumn || creditColumn) {
      const debit = debitColumn ? parseAmount(row[debitColumn] || '0') : 0;
      const credit = creditColumn ? parseAmount(row[creditColumn] || '0') : 0;

      if (debit !== 0) {
        amount = -Math.abs(debit);
      } else if (credit !== 0) {
        amount = Math.abs(credit);
      }
    }

    let description = '';
    if (descriptionColumn) {
      description = row[descriptionColumn] || '';
    } else {
      for (const header of headers) {
        if (row[header] && row[header].length > 3 && !header.match(/date|amount|debit|credit|balance/i)) {
          description = row[header];
          break;
        }
      }
    }

    const date = dateColumn ? row[dateColumn] : '';
    const category = categoryColumn ? row[categoryColumn] : '';

    if (amount !== 0 && description) {
      const isNonNegotiable = nonNegotiables.some(nn =>
        description.toLowerCase().includes(nn.label.toLowerCase())
      );

      transactions.push({
        date,
        description,
        amount,
        category: category || 'Uncategorized',
        vendor: description,
        isNonNegotiable,
      });
    }
  }

  return transactions;
}


export function generateSampleData(
  nonNegotiables: NonNegotiable[],
  priorities: Priority[]
): Transaction[] {
  const transactions: Transaction[] = [];
  const today = new Date();

  nonNegotiables.forEach(nn => {
    if (nn.amount) {
      transactions.push({
        date: new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString(),
        description: nn.label,
        amount: -nn.amount,
        category: 'Non-Negotiable',
        vendor: nn.label,
        isNonNegotiable: true,
      });
    }
  });

  const sampleCategories = [
    { keywords: ['software', 'tools', 'tech'], amounts: [500, 1200, 850, 450] },
    { keywords: ['training', 'course', 'workshop'], amounts: [750, 1500, 900] },
    { keywords: ['marketing', 'advertising', 'promotion'], amounts: [2000, 1200, 3000] },
    { keywords: ['supplies', 'equipment', 'materials'], amounts: [300, 450, 600, 200] },
    { keywords: ['consulting', 'contractor', 'services'], amounts: [5000, 3500, 4200] },
  ];

  priorities.forEach((priority, pIndex) => {
    const sampleSet = sampleCategories[pIndex % sampleCategories.length];

    sampleSet.amounts.forEach((amount, idx) => {
      transactions.push({
        date: new Date(today.getFullYear(), today.getMonth(), 5 + idx * 7).toISOString(),
        description: `${sampleSet.keywords[0]} - ${priority.name}`,
        amount: -amount,
        category: priority.name,
        vendor: sampleSet.keywords[idx % sampleSet.keywords.length],
        isNonNegotiable: false,
      });
    });
  });

  return transactions;
}
