import { constrainPanelPosition } from '../model/constraints';
import { createInitialDesign } from '../model/geometry';
import type { FurnitureConfig, FurnitureDesign } from '../model/types';

export type FurnitureState = FurnitureDesign | null;

export type FurnitureAction =
  | { type: 'configure'; config: FurnitureConfig }
  | { type: 'movePanel'; panelId: string; position: number }
  | { type: 'reset' };

export function furnitureReducer(
  state: FurnitureState,
  action: FurnitureAction,
): FurnitureState {
  switch (action.type) {
    case 'configure':
      return createInitialDesign(action.config);
    case 'movePanel': {
      if (!state) {
        return state;
      }
      const result = constrainPanelPosition(state, action.panelId, action.position);
      if (!result.valid) {
        return state;
      }
      const current = [...state.shelves, ...state.partitions].find(
        (panel) => panel.id === action.panelId,
      );
      if (!current || current.position === result.position) {
        return state;
      }
      const move = (panel: (typeof state.shelves)[number]) =>
        panel.id === action.panelId ? { ...panel, position: result.position } : panel;
      return {
        ...state,
        shelves: state.shelves.map(move),
        partitions: state.partitions.map(move),
      };
    }
    case 'reset':
      return null;
    default:
      return state;
  }
}
