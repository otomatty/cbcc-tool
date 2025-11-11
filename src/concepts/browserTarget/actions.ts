/**
 * BrowserTarget Concept - Actions
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./state.ts
 *
 * Related Documentation:
 *   - Spec: ./browserTarget.spec.md
 */

import type { BrowserTargetState, BrowserVersion } from './state.js';
import browserslist from 'browserslist';

export const resolveTargets = (
  state: BrowserTargetState,
  queries: string[]
): BrowserTargetState => {
  try {
    const browsers = browserslist(queries);
    const resolved: BrowserVersion[] = browsers
      .map((browser) => {
        const parts = browser.split(' ');
        const name = parts[0];
        const version = parts[1] || '';
        return {
          browser: name,
          version,
        };
      })
      .filter((bv): bv is BrowserVersion => bv.browser !== undefined);

    return {
      ...state,
      queries,
      resolved,
      resolvedAt: new Date(),
    };
  } catch (error) {
    console.warn('Failed to resolve browser targets:', error);
    return {
      ...state,
      queries,
      resolved: [],
      resolvedAt: null,
    };
  }
};

export const normalizeTargets = (targets: string[]): string[] => {
  return targets.map((target) => {
    // If it's already a browserslist query, return as-is
    if (
      target.includes('>') ||
      target.includes('<') ||
      target.includes('last') ||
      target.includes('not') ||
      target.includes('ESR')
    ) {
      return target;
    }

    // Simple browser names to browserslist format
    const normalized: Record<string, string> = {
      chrome: 'chrome > 0',
      firefox: 'firefox > 0',
      safari: 'safari > 0',
      edge: 'edge > 0',
    };

    const lowerTarget = target.toLowerCase();
    return normalized[lowerTarget] || target;
  });
};

export const getBrowserVersions = (state: BrowserTargetState): BrowserVersion[] => {
  return state.resolved;
};

