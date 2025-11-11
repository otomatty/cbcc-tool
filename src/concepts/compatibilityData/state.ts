/**
 * CompatibilityData Concept - State
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - None
 *
 * Related Documentation:
 *   - Spec: ./compatibilityData.spec.md
 */

import type { BrowserVersion } from '../browserTarget/state.js';

export type CompatibilityCategory = 'html' | 'css' | 'javascript' | 'api';
export type CompatibilityType =
  | 'element'
  | 'attribute'
  | 'property'
  | 'function'
  | 'selector'
  | 'atrule'
  | 'api';

export interface ProblematicItem {
  category: CompatibilityCategory;
  name: string;
  type: CompatibilityType;
  incompatibleBrowsers: BrowserVersion[];
  mdnUrl?: string;
}

export interface CompatibilityDataState {
  bcdData: unknown;
  problematicList: ProblematicItem[];
  loadedAt: Date | null;
}

export const initialCompatibilityDataState: CompatibilityDataState = {
  bcdData: null,
  problematicList: [],
  loadedAt: null,
};

