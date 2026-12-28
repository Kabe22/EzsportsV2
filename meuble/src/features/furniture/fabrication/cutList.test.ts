import { describe, expect, it } from 'vitest';
import { createCutListCsv } from '../export/csv';
import { DEFAULT_CONFIG, createInitialDesign } from '../model/geometry';
import { generateCutList, getAssemblySteps } from './cutList';

const design = createInitialDesign({
  ...DEFAULT_CONFIG,
  width: 1000,
  height: 1200,
  caseCount: 3,
  partitionCount: 1,
});

describe('fabrication', () => {
  it('génère les côtés, traverses, étagères, cloisons et le dos', () => {
    const rows = generateCutList(design);

    expect(rows.find((row) => row.partNumber === 'COTE-01')?.quantity).toBe(2);
    expect(rows.find((row) => row.partNumber === 'TRAV-01')?.quantity).toBe(2);
    expect(rows.filter((row) => row.location === 'étagère')).toHaveLength(2);
    expect(rows.filter((row) => row.location === 'cloison')).toHaveLength(1);
    expect(rows.find((row) => row.location === 'dos')).toBeDefined();
  });

  it('documente les encoches des deux panneaux qui se croisent', () => {
    const rows = generateCutList(design);
    const shelf = rows.find((row) => row.location === 'étagère');
    const partition = rows.find((row) => row.location === 'cloison');

    expect(shelf?.notches).toContain('partition-1');
    expect(shelf?.notches).toContain('profondeur 9 mm');
    expect(partition?.notches).toContain('shelf-1');
  });

  it('fournit les étapes de perçage, assemblage et fixation du dos', () => {
    const steps = getAssemblySteps(design);

    expect(steps[0]).toContain('Tracer');
    expect(steps[1]).toContain('Percer');
    expect(steps.at(-1)).toContain('dos');
  });

  it('crée un CSV lisible avec les dimensions et les encoches', () => {
    const csv = createCutListCsv(generateCutList(design));

    expect(csv).toContain('N° pièce');
    expect(csv).toContain('ETAG-01');
    expect(csv).toContain('partition-1');
    expect(csv.charCodeAt(0)).toBe(0xfeff);
  });
});
