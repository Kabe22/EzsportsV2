import { describe, expect, it } from 'vitest';
import { constrainPanelPosition } from './constraints';
import {
  DEFAULT_CONFIG,
  createInitialDesign,
  getCaseMeasurements,
  getInterior,
  getPanelRect,
  validateConfig,
} from './geometry';
import { furnitureReducer } from '../state/furnitureReducer';

const config = {
  ...DEFAULT_CONFIG,
  width: 1000,
  height: 1200,
  depth: 350,
  panelThickness: 20,
  caseCount: 3,
  partitionCount: 1,
};

describe('geometry', () => {
  it('crée les étagères et cloisons dans le caisson', () => {
    const design = createInitialDesign(config);
    const interior = getInterior(config);

    expect(design.shelves).toHaveLength(2);
    expect(design.partitions).toHaveLength(1);
    for (const panel of [...design.shelves, ...design.partitions]) {
      const rect = getPanelRect(design, panel);
      expect(rect.x).toBeGreaterThanOrEqual(interior.x);
      expect(rect.y).toBeGreaterThanOrEqual(interior.y);
      expect(rect.x + rect.width).toBeLessThanOrEqual(interior.x + interior.width);
      expect(rect.y + rect.height).toBeLessThanOrEqual(interior.y + interior.height);
    }
  });

  it('refuse un chevauchement et impose 150 mm entre étagères', () => {
    const design = createInitialDesign(config);
    const shelf = design.shelves[0];
    const other = design.shelves[1];
    const result = constrainPanelPosition(design, shelf.id, other.position);

    expect(result.valid).toBe(false);
    expect(result.position).toBe(shelf.position);
    expect(result.message).toContain('150 mm');
  });

  it('limite une étagère aux limites intérieures', () => {
    const design = createInitialDesign(config);
    const shelf = design.shelves[0];
    const result = constrainPanelPosition(design, shelf.id, -1000);

    expect(result.valid).toBe(true);
    expect(result.position).toBeGreaterThanOrEqual(config.panelThickness * 1.5);
  });

  it('refuse le chevauchement de deux cloisons', () => {
    const design = createInitialDesign({ ...config, partitionCount: 2 });
    const partition = design.partitions[0];
    const result = constrainPanelPosition(
      design,
      partition.id,
      design.partitions[1].position,
    );

    expect(result.valid).toBe(false);
    expect(result.position).toBe(partition.position);
  });

  it('calcule les cotes de la case au-dessus et en dessous', () => {
    const design = createInitialDesign(config);
    const shelf = design.shelves[0];
    const measurements = getCaseMeasurements(design, shelf.id);

    expect(measurements?.above).toBeGreaterThan(0);
    expect(measurements?.below).toBeGreaterThan(0);
    expect(measurements?.positionFromBottom).toBeGreaterThan(0);
  });

  it('met à jour le state uniquement pour une position valide', () => {
    const design = createInitialDesign(config);
    const shelf = design.shelves[0];
    const next = furnitureReducer(design, {
      type: 'movePanel',
      panelId: shelf.id,
      position: shelf.position + 10,
    });

    expect(next?.shelves[0].position).toBeCloseTo(shelf.position + 10, 1);
    const invalid = furnitureReducer(next ?? design, {
      type: 'movePanel',
      panelId: shelf.id,
      position: next?.shelves[1].position ?? 0,
    });
    expect(invalid).toBe(next);
  });

  it('signale une configuration impossible', () => {
    expect(validateConfig({ ...config, caseCount: 0 })).not.toHaveLength(0);
    expect(validateConfig({ ...config, height: 250, caseCount: 5 })).not.toHaveLength(0);
  });
});
