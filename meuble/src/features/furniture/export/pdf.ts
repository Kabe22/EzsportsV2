import { generateCutList, getAssemblySteps } from '../fabrication/cutList';
import type { FurnitureDesign } from '../model/types';

export async function downloadCutListPdf(design: FurnitureDesign): Promise<void> {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  const rows = generateCutList(design);
  const steps = getAssemblySteps(design);
  let y = 18;

  const ensureSpace = (height: number) => {
    if (y + height > 280) {
      doc.addPage();
      y = 18;
    }
  };

  const write = (text: string, size = 10) => {
    doc.setFontSize(size);
    const lines = doc.splitTextToSize(text, 180) as string[];
    for (const line of lines) {
      ensureSpace(6);
      doc.text(line, 15, y);
      y += 6;
    }
  };

  doc.setFontSize(18);
  doc.text('Plan de fabrication', 15, y);
  y += 12;
  write(
    `Meuble ${design.config.width} × ${design.config.height} × ${design.config.depth} mm — panneaux ${design.config.panelThickness} mm`,
    11,
  );
  write(
    `${design.config.caseCount} case(s) horizontale(s), ${design.config.partitionCount} cloison(s) verticale(s)`,
    11,
  );
  y += 5;
  write('Liste de découpes', 14);
  write('N° | Qté | L × H × ép. (mm) | Fil | Emplacement | Encoches', 9);
  y += 2;

  for (const row of rows) {
    ensureSpace(18);
    write(
      `${row.partNumber} | ${row.quantity} | ${row.length} × ${row.height} × ${row.thickness} | ${row.grain} | ${row.location}`,
      9,
    );
    write(`Encoches : ${row.notches}`, 8);
    y += 2;
  }

  y += 5;
  ensureSpace(25);
  write('Étapes de montage', 14);
  steps.forEach((step, index) => {
    write(`${index + 1}. ${step}`, 10);
    y += 2;
  });

  doc.save('plan-de-fabrication.pdf');
}
