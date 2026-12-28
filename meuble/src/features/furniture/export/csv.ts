import type { CutListRow } from '../model/types';
import { downloadBlob } from './download';

const headers = [
  'N° pièce',
  'Quantité',
  'L (mm)',
  'H (mm)',
  'Épaisseur (mm)',
  'Sens du fil du bois',
  'Emplacement',
  'Encoches',
];

function escapeCsv(value: string | number): string {
  return `"${String(value).replaceAll('"', '""')}"`;
}

export function createCutListCsv(rows: CutListRow[]): string {
  const lines = [
    headers,
    ...rows.map((row) => [
      row.partNumber,
      row.quantity,
      row.length,
      row.height,
      row.thickness,
      row.grain,
      row.location,
      row.notches,
    ]),
  ];
  return `\uFEFF${lines.map((line) => line.map(escapeCsv).join(';')).join('\r\n')}`;
}

export function downloadCutListCsv(rows: CutListRow[]): void {
  const blob = new Blob([createCutListCsv(rows)], { type: 'text/csv;charset=utf-8' });
  downloadBlob(blob, 'plan-de-coupe.csv');
}
