import {
  getPartitionRect,
  getShelfRect,
  roundMm,
} from '../model/geometry';
import type { CutListRow, FurnitureDesign } from '../model/types';

function crossingNotches(
  design: FurnitureDesign,
  panelId: string,
  kind: 'shelf' | 'partition',
): string {
  const thickness = design.config.panelThickness;
  const panel = kind === 'shelf'
    ? design.shelves.find((item) => item.id === panelId)
    : design.partitions.find((item) => item.id === panelId);
  if (!panel) {
    return '—';
  }

  const rect = kind === 'shelf'
    ? getShelfRect(design.config, panel)
    : getPartitionRect(design.config, panel);
  const crossingPanels = kind === 'shelf' ? design.partitions : design.shelves;
  const notches = crossingPanels.flatMap((crossing) => {
    const crossingRect = kind === 'shelf'
      ? getPartitionRect(design.config, crossing)
      : getShelfRect(design.config, crossing);
    const crosses =
      crossingRect.x < rect.x + rect.width &&
      crossingRect.x + crossingRect.width > rect.x &&
      crossingRect.y < rect.y + rect.height &&
      crossingRect.y + crossingRect.height > rect.y;
    if (!crosses) {
      return [];
    }
    const center = kind === 'shelf'
      ? crossing.position - rect.x
      : crossing.position - rect.y;
    const label = kind === 'shelf' ? crossing.id : crossing.id;
    return [
      `${label} : centre à ${roundMm(center)} mm, largeur ${thickness} mm, profondeur ${roundMm(thickness / 2)} mm`,
    ];
  });

  return notches.length > 0 ? notches.join(' | ') : '—';
}

export function generateCutList(design: FurnitureDesign): CutListRow[] {
  const { config } = design;
  const thickness = config.panelThickness;
  const interiorWidth = config.width - thickness * 2;
  const rows: CutListRow[] = [
    {
      partNumber: 'COTE-01',
      quantity: 2,
      length: config.depth,
      height: config.height,
      thickness,
      grain: 'vertical',
      location: 'côté',
      notches: '—',
    },
    {
      partNumber: 'TRAV-01',
      quantity: 2,
      length: interiorWidth,
      height: config.depth,
      thickness,
      grain: 'horizontal',
      location: 'traverse',
      notches: '—',
    },
  ];

  design.shelves.forEach((shelf, index) => {
    const rect = getShelfRect(config, shelf);
    rows.push({
      partNumber: `ETAG-${String(index + 1).padStart(2, '0')}`,
      quantity: 1,
      length: rect.width,
      height: config.depth,
      thickness,
      grain: 'horizontal',
      location: 'étagère',
      notches: crossingNotches(design, shelf.id, 'shelf'),
    });
  });

  design.partitions.forEach((partition, index) => {
    const rect = getPartitionRect(config, partition);
    rows.push({
      partNumber: `CLOI-${String(index + 1).padStart(2, '0')}`,
      quantity: 1,
      length: rect.height,
      height: config.depth,
      thickness,
      grain: 'vertical',
      location: 'cloison',
      notches: crossingNotches(design, partition.id, 'partition'),
    });
  });

  rows.push({
    partNumber: 'DOS-01',
    quantity: 1,
    length: config.width,
    height: config.height,
    thickness,
    grain: 'vertical',
    location: 'dos',
    notches: '—',
  });

  return rows;
}

export function getAssemblySteps(design: FurnitureDesign): string[] {
  const notchCount = design.shelves.length * design.partitions.length;
  return [
    'Tracer les implantations des côtés, traverses, cloisons et étagères sur les panneaux.',
    'Percer les assemblages et les fixations du dos aux emplacements repérés.',
    `Réaliser les encoches à mi-épaisseur : ${notchCount} intersection(s) étagère/cloison à usiner.`,
    'Assembler les côtés et les traverses, puis vérifier l’équerre du caisson.',
    'Insérer les cloisons verticales et ajuster leur position avec les étagères.',
    'Fixer les étagères en ajustant les encoches à mi-épaisseur.',
    'Fixer le dos en contrôlant les diagonales et les cotes finales.',
  ];
}
