import {
  MIN_SHELF_GAP,
  getInterior,
  getPanelById,
  roundMm,
} from './geometry';
import type { FurnitureDesign, PositionResult } from './types';

export function constrainPanelPosition(
  design: FurnitureDesign,
  panelId: string,
  requestedPosition: number,
): PositionResult {
  const panel = getPanelById(design, panelId);
  if (!panel) {
    return { position: 0, valid: false, message: 'Panneau introuvable.' };
  }
  if (!Number.isFinite(requestedPosition)) {
    return { position: panel.position, valid: false, message: 'Position invalide.' };
  }

  const interior = getInterior(design.config);
  const thickness = design.config.panelThickness;
  const isShelf = panel.kind === 'shelf';
  const minimum = (isShelf ? interior.y : interior.x) + thickness / 2;
  const maximum = isShelf
    ? interior.y + interior.height - thickness / 2
    : interior.x + interior.width - thickness / 2;
  const clamped = Math.min(maximum, Math.max(minimum, requestedPosition));
  const siblings = isShelf ? design.shelves : design.partitions;

  for (const sibling of siblings) {
    if (sibling.id === panel.id) {
      continue;
    }
    const requiredDistance = isShelf ? thickness + MIN_SHELF_GAP : thickness;
    if (Math.abs(clamped - sibling.position) + 0.0001 < requiredDistance) {
      return {
        position: panel.position,
        valid: false,
        message: isShelf
          ? `Gardez ${MIN_SHELF_GAP} mm minimum entre les étagères.`
          : 'Les cloisons verticales ne peuvent pas se chevaucher.',
      };
    }
  }

  return { position: roundMm(clamped), valid: true };
}
