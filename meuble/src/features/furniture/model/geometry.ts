import type {
  CaseMeasurements,
  FurnitureConfig,
  FurnitureDesign,
  PanelPosition,
  Rect,
} from './types';

export const MIN_SHELF_GAP = 150;

export const DEFAULT_CONFIG: FurnitureConfig = {
  width: 1200,
  height: 1800,
  depth: 400,
  panelThickness: 18,
  caseCount: 4,
  partitionCount: 1,
};

export function roundMm(value: number): number {
  return Math.round(value * 10) / 10;
}

export function getInterior(config: FurnitureConfig): Rect {
  const thickness = config.panelThickness;
  return {
    x: thickness,
    y: thickness,
    width: config.width - thickness * 2,
    height: config.height - thickness * 2,
  };
}

export function validateConfig(config: FurnitureConfig): string[] {
  const errors: string[] = [];
  const positiveFields: Array<[keyof FurnitureConfig, string]> = [
    ['width', 'La largeur'],
    ['height', 'La hauteur'],
    ['depth', 'La profondeur'],
    ['panelThickness', 'L’épaisseur des panneaux'],
  ];

  for (const [field, label] of positiveFields) {
    if (!Number.isFinite(config[field]) || config[field] <= 0) {
      errors.push(`${label} doit être un nombre positif.`);
    }
  }

  if (!Number.isInteger(config.caseCount) || config.caseCount < 1) {
    errors.push('Le nombre de cases horizontales doit être un entier supérieur ou égal à 1.');
  }

  if (!Number.isInteger(config.partitionCount) || config.partitionCount < 0) {
    errors.push('Le nombre de cloisons verticales doit être un entier positif ou nul.');
  }

  if (errors.length > 0) {
    return errors;
  }

  const thickness = config.panelThickness;
  if (config.width <= thickness * 2 || config.height <= thickness * 2) {
    errors.push('Le caisson doit être plus grand que deux épaisseurs de panneau.');
    return errors;
  }

  const shelfCount = config.caseCount - 1;
  const clearCaseHeight =
    (config.height - thickness * 2 - shelfCount * thickness) / config.caseCount;
  if (clearCaseHeight < MIN_SHELF_GAP) {
    errors.push(`La hauteur ne permet pas ${MIN_SHELF_GAP} mm minimum entre les étagères.`);
  }

  const clearCaseWidth =
    (config.width - thickness * 2 - config.partitionCount * thickness) /
    (config.partitionCount + 1);
  if (clearCaseWidth <= 0) {
    errors.push('La largeur ne permet pas d’insérer les cloisons verticales.');
  }

  return errors;
}

export function createInitialDesign(config: FurnitureConfig): FurnitureDesign {
  const interior = getInterior(config);
  const thickness = config.panelThickness;
  const shelfCount = config.caseCount - 1;
  const clearCaseHeight =
    (interior.height - shelfCount * thickness) / config.caseCount;

  const shelves: PanelPosition[] = Array.from({ length: shelfCount }, (_, index) => {
    const number = index + 1;
    const bottom = interior.y + number * clearCaseHeight + index * thickness;
    return {
      id: `shelf-${number}`,
      kind: 'shelf',
      position: bottom + thickness / 2,
    };
  });

  const clearCaseWidth =
    (interior.width - config.partitionCount * thickness) / (config.partitionCount + 1);
  const partitions: PanelPosition[] = Array.from(
    { length: config.partitionCount },
    (_, index) => {
      const number = index + 1;
      const left = interior.x + number * clearCaseWidth + index * thickness;
      return {
        id: `partition-${number}`,
        kind: 'partition',
        position: left + thickness / 2,
      };
    },
  );

  return { config: { ...config }, shelves, partitions };
}

export function getShelfRect(config: FurnitureConfig, shelf: PanelPosition): Rect {
  const interior = getInterior(config);
  return {
    x: interior.x,
    y: shelf.position - config.panelThickness / 2,
    width: interior.width,
    height: config.panelThickness,
  };
}

export function getPartitionRect(
  config: FurnitureConfig,
  partition: PanelPosition,
): Rect {
  const interior = getInterior(config);
  return {
    x: partition.position - config.panelThickness / 2,
    y: interior.y,
    width: config.panelThickness,
    height: interior.height,
  };
}

export function getPanelRect(design: FurnitureDesign, panel: PanelPosition): Rect {
  return panel.kind === 'shelf'
    ? getShelfRect(design.config, panel)
    : getPartitionRect(design.config, panel);
}

export function getPanelById(
  design: FurnitureDesign,
  id: string,
): PanelPosition | undefined {
  return [...design.shelves, ...design.partitions].find((panel) => panel.id === id);
}

export function getCaseMeasurements(
  design: FurnitureDesign,
  panelId: string,
): CaseMeasurements | undefined {
  const panel = getPanelById(design, panelId);
  if (!panel) {
    return undefined;
  }

  const interior = getInterior(design.config);
  const thickness = design.config.panelThickness;
  const rect = getPanelRect(design, panel);

  if (panel.kind === 'shelf') {
    const sorted = [...design.shelves].sort((a, b) => a.position - b.position);
    const index = sorted.findIndex((item) => item.id === panel.id);
    const previous = sorted[index - 1];
    const next = sorted[index + 1];
    const belowBoundary = previous
      ? getShelfRect(design.config, previous).y + thickness
      : interior.y;
    const aboveBoundary = next
      ? getShelfRect(design.config, next).y
      : interior.y + interior.height;

    return {
      above: aboveBoundary - (rect.y + rect.height),
      below: rect.y - belowBoundary,
      left: 0,
      right: 0,
      positionFromBottom: rect.y,
      positionFromLeft: 0,
    };
  }

  const sorted = [...design.partitions].sort((a, b) => a.position - b.position);
  const index = sorted.findIndex((item) => item.id === panel.id);
  const previous = sorted[index - 1];
  const next = sorted[index + 1];
  const leftBoundary = previous
    ? getPartitionRect(design.config, previous).x + thickness
    : interior.x;
  const rightBoundary = next
    ? getPartitionRect(design.config, next).x
    : interior.x + interior.width;

  return {
    above: 0,
    below: 0,
    left: rect.x - leftBoundary,
    right: rightBoundary - (rect.x + rect.width),
    positionFromBottom: rect.y,
    positionFromLeft: rect.x,
  };
}
