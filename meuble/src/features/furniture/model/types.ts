export interface FurnitureConfig {
  width: number;
  height: number;
  depth: number;
  panelThickness: number;
  caseCount: number;
  partitionCount: number;
}

export type PanelKind = 'shelf' | 'partition';

export interface PanelPosition {
  id: string;
  kind: PanelKind;
  position: number;
}

export interface FurnitureDesign {
  config: FurnitureConfig;
  shelves: PanelPosition[];
  partitions: PanelPosition[];
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CaseMeasurements {
  above: number;
  below: number;
  left: number;
  right: number;
  positionFromBottom: number;
  positionFromLeft: number;
}

export interface PositionResult {
  position: number;
  valid: boolean;
  message?: string;
}

export type GrainDirection = 'horizontal' | 'vertical';

export type PanelLocation = 'côté' | 'traverse' | 'étagère' | 'cloison' | 'dos';

export interface CutListRow {
  partNumber: string;
  quantity: number;
  length: number;
  height: number;
  thickness: number;
  grain: GrainDirection;
  location: PanelLocation;
  notches: string;
}
