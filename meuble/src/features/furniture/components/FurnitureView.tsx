import { useRef } from 'react';
import type { KeyboardEvent } from 'react';
import { getCaseMeasurements, getPanelRect, getInterior, roundMm } from '../model/geometry';
import type { FurnitureDesign, PanelPosition, Rect } from '../model/types';
import { usePanelDrag } from '../hooks/usePanelDrag';

interface FurnitureViewProps {
  design: FurnitureDesign;
  onMovePanel: (panelId: string, position: number) => void;
}

function svgRect(rect: Rect, furnitureHeight: number) {
  return {
    x: rect.x,
    y: furnitureHeight - rect.y - rect.height,
    width: rect.width,
    height: rect.height,
  };
}

function panelName(panel: PanelPosition): string {
  const number = panel.id.split('-').at(-1);
  return panel.kind === 'shelf' ? `Étagère ${number}` : `Cloison ${number}`;
}

export function FurnitureView({ design, onMovePanel }: FurnitureViewProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const { config } = design;
  const interior = getInterior(config);

  const toModelPoint = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) {
      return { x: 0, y: 0 };
    }
    const matrix = svg.getScreenCTM();
    if (matrix) {
      const point = svg.createSVGPoint();
      point.x = clientX;
      point.y = clientY;
      const local = point.matrixTransform(matrix.inverse());
      return { x: local.x, y: config.height - local.y };
    }
    const bounds = svg.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) {
      return { x: 0, y: 0 };
    }
    return {
      x: ((clientX - bounds.left) / bounds.width) * config.width,
      y: config.height - ((clientY - bounds.top) / bounds.height) * config.height,
    };
  };

  const { draggedPanelId, dragError, startDrag, moveDrag, endDrag } = usePanelDrag({
    design,
    onMovePanel,
    toModelPoint,
  });

  const moveWithKeyboard = (event: KeyboardEvent<SVGGElement>, panel: PanelPosition) => {
    const directions: Record<string, number> = {
      ArrowUp: 1,
      ArrowDown: -1,
      ArrowRight: 1,
      ArrowLeft: -1,
    };
    const direction = directions[event.key];
    if (!direction) {
      return;
    }
    event.preventDefault();
    const horizontal = panel.kind === 'partition';
    if ((horizontal && !event.key.startsWith('ArrowLeft') && !event.key.startsWith('ArrowRight')) ||
      (!horizontal && (event.key === 'ArrowLeft' || event.key === 'ArrowRight'))) {
      return;
    }
    const step = event.shiftKey ? 50 : 10;
    onMovePanel(panel.id, panel.position + direction * step);
  };

  const renderMovablePanel = (panel: PanelPosition) => {
    const rect = svgRect(getPanelRect(design, panel), config.height);
    const isDragged = draggedPanelId === panel.id;
    return (
      <g
        key={panel.id}
        className={`movable-panel ${panel.kind} ${isDragged ? 'is-dragged' : ''}`}
        role="slider"
        tabIndex={0}
        aria-label={`${panelName(panel)}. Utilisez les flèches pour la déplacer.`}
        aria-valuemin={0}
        aria-valuemax={panel.kind === 'shelf' ? config.height : config.width}
        aria-valuenow={roundMm(panel.position)}
        onPointerDown={(event) => startDrag(event, panel)}
        onKeyDown={(event) => moveWithKeyboard(event, panel)}
      >
        <title>{`${panelName(panel)} — glisser pour repositionner`}</title>
        <rect {...rect} />
      </g>
    );
  };

  const draggedPanel = [...design.shelves, ...design.partitions].find(
    (panel) => panel.id === draggedPanelId,
  );
  const measurements = draggedPanel ? getCaseMeasurements(design, draggedPanel.id) : undefined;
  const draggedRect = draggedPanel ? getPanelRect(design, draggedPanel) : undefined;
  const labelStyle = draggedPanel && draggedRect
    ? {
        left: `${draggedPanel.kind === 'shelf' ? 50 : (draggedRect.x / config.width) * 100}%`,
        top: `${draggedPanel.kind === 'shelf'
          ? Math.max(18, 100 - ((draggedRect.y + draggedRect.height) / config.height) * 100)
          : 18}%`,
      }
    : undefined;

  return (
    <section className="panel-card view-card" aria-labelledby="view-title">
      <div className="section-heading view-heading">
        <div>
          <p className="eyebrow">Étape 2</p>
          <h1 id="view-title">Vue interactive</h1>
          <p>Glissez une étagère verticalement ou une cloison horizontalement.</p>
        </div>
        <div className="config-summary" aria-label="Configuration actuelle">
          <span>{config.width} × {config.height} × {config.depth} mm</span>
          <span>Panneaux {config.panelThickness} mm</span>
        </div>
      </div>
      <div className="svg-wrap">
        <svg
          ref={svgRef}
          className="furniture-svg"
          viewBox={`0 0 ${config.width} ${config.height}`}
          role="img"
          aria-label="Coupe de face du meuble"
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <rect className="caisson-back" x={interior.x} y={interior.y} width={interior.width} height={interior.height} />
          <rect className="caisson-panel" x={0} y={0} width={config.panelThickness} height={config.height} />
          <rect className="caisson-panel" x={config.width - config.panelThickness} y={0} width={config.panelThickness} height={config.height} />
          <rect className="caisson-panel" x={interior.x} y={0} width={interior.width} height={config.panelThickness} />
          <rect className="caisson-panel" x={interior.x} y={config.height - config.panelThickness} width={interior.width} height={config.panelThickness} />
          {design.partitions.map(renderMovablePanel)}
          {design.shelves.map(renderMovablePanel)}
        </svg>
        {draggedPanel && measurements && labelStyle && (
          <div className="dimension-label" role="status" style={labelStyle}>
            <strong>{panelName(draggedPanel)}</strong>
            {draggedPanel.kind === 'shelf' ? (
              <>
                <span>Case au-dessus : {roundMm(measurements.above)} mm</span>
                <span>Case en dessous : {roundMm(measurements.below)} mm</span>
                <span>Position du bas : {roundMm(measurements.positionFromBottom)} mm</span>
              </>
            ) : (
              <>
                <span>Case à gauche : {roundMm(measurements.left)} mm</span>
                <span>Case à droite : {roundMm(measurements.right)} mm</span>
                <span>Position depuis la gauche : {roundMm(measurements.positionFromLeft)} mm</span>
              </>
            )}
            {dragError && <span className="drag-error">{dragError}</span>}
          </div>
        )}
      </div>
      <p className="view-help">Astuce tactile : maintenez le panneau puis faites-le glisser. Au clavier, utilisez les flèches et Maj pour un pas de 50 mm.</p>
    </section>
  );
}
