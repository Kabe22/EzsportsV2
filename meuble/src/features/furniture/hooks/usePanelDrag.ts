import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { constrainPanelPosition } from '../model/constraints';
import type { FurnitureDesign, PanelPosition } from '../model/types';

interface DragSession {
  pointerId: number;
  panelId: string;
  kind: PanelPosition['kind'];
}

interface UsePanelDragOptions {
  design: FurnitureDesign;
  onMovePanel: (panelId: string, position: number) => void;
  toModelPoint: (clientX: number, clientY: number) => { x: number; y: number };
}

export function usePanelDrag({
  design,
  onMovePanel,
  toModelPoint,
}: UsePanelDragOptions) {
  const session = useRef<DragSession | null>(null);
  const [draggedPanelId, setDraggedPanelId] = useState<string | null>(null);
  const [dragError, setDragError] = useState<string | null>(null);

  const startDrag = (event: ReactPointerEvent<SVGGElement>, panel: PanelPosition) => {
    if (event.pointerType === 'mouse' && event.button !== 0) {
      return;
    }
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    session.current = { pointerId: event.pointerId, panelId: panel.id, kind: panel.kind };
    setDraggedPanelId(panel.id);
    setDragError(null);
  };

  const moveDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    const current = session.current;
    if (!current || current.pointerId !== event.pointerId) {
      return;
    }
    const point = toModelPoint(event.clientX, event.clientY);
    const requestedPosition = current.kind === 'shelf' ? point.y : point.x;
    const result = constrainPanelPosition(design, current.panelId, requestedPosition);
    setDragError(result.valid ? null : result.message ?? 'Position non disponible.');
    onMovePanel(current.panelId, requestedPosition);
  };

  const endDrag = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (session.current?.pointerId !== event.pointerId) {
      return;
    }
    session.current = null;
    setDraggedPanelId(null);
    setDragError(null);
  };

  return { draggedPanelId, dragError, startDrag, moveDrag, endDrag };
}
