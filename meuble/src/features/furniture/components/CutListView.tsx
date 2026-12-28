import { generateCutList, getAssemblySteps } from '../fabrication/cutList';
import { downloadCutListCsv } from '../export/csv';
import { downloadCutListPdf } from '../export/pdf';
import { roundMm } from '../model/geometry';
import type { FurnitureDesign } from '../model/types';

interface CutListViewProps {
  design: FurnitureDesign;
}

export function CutListView({ design }: CutListViewProps) {
  const rows = generateCutList(design);
  const steps = getAssemblySteps(design);

  return (
    <section className="panel-card cutlist-card" aria-labelledby="cutlist-title">
      <div className="section-heading cutlist-heading">
        <div>
          <p className="eyebrow">Étape 3</p>
          <h1 id="cutlist-title">Plan de fabrication</h1>
          <p>Découpes, sens du fil, encoches et ordre de montage.</p>
        </div>
        <div className="export-actions">
          <button type="button" onClick={() => downloadCutListCsv(rows)}>Télécharger CSV</button>
          <button className="primary-button" type="button" onClick={() => void downloadCutListPdf(design)}>Télécharger PDF</button>
        </div>
      </div>
      <div className="config-summary cutlist-summary">
        <span>{design.config.width} × {design.config.height} × {design.config.depth} mm</span>
        <span>{rows.length} référence(s) de coupe</span>
        <span>{steps.length} étapes de montage</span>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>N° de pièce</th>
              <th>Qté</th>
              <th>L × H × ép. (mm)</th>
              <th>Sens du fil</th>
              <th>Emplacement</th>
              <th>Encoches / ajustement</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.partNumber}>
                <td>{row.partNumber}</td>
                <td>{row.quantity}</td>
                <td>{roundMm(row.length)} × {roundMm(row.height)} × {roundMm(row.thickness)}</td>
                <td>{row.grain}</td>
                <td>{row.location}</td>
                <td>{row.notches}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="assembly-section">
        <h2>Étapes de montage</h2>
        <ol>
          {steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </div>
      <p className="form-hint">Les encoches sont calculées à mi-épaisseur pour les intersections étagères/cloisons.</p>
    </section>
  );
}
