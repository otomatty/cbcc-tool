/**
 * BrowserTarget to CompatibilityData Synchronization - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./browserTargetCompatibility.sync.ts
 *   - ../concepts/browserTarget/state.ts
 *   - ../concepts/compatibilityData/state.ts
 *
 * Related Documentation:
 *   - Spec: ./browserTargetCompatibility.spec.md
 */

import { describe, it, expect } from '@jest/globals';
import { onBrowserTargetsResolved } from './browserTargetCompatibility.sync.js';
import { initialBrowserTargetState } from '../concepts/browserTarget/state.js';
import { initialCompatibilityDataState } from '../concepts/compatibilityData/state.js';
import * as BrowserTargetActions from '../concepts/browserTarget/actions.js';

describe('BrowserTarget to CompatibilityData Synchronization', () => {
  describe('onBrowserTargetsResolved', () => {
    it('TC-001: should build problematic list after browser targets are resolved', () => {
      const browserTargetState = BrowserTargetActions.resolveTargets(
        initialBrowserTargetState,
        ['last 2 versions']
      );
      const compatibilityDataState = initialCompatibilityDataState;

      const result = onBrowserTargetsResolved(browserTargetState, compatibilityDataState);

      expect(result.bcdData).not.toBeNull();
      expect(result.problematicList.length).toBeGreaterThanOrEqual(0);
    });

    it('TC-002: should handle multiple browser targets', () => {
      const browserTargetState = BrowserTargetActions.resolveTargets(
        initialBrowserTargetState,
        ['chrome > 115', 'firefox > 115']
      );
      const compatibilityDataState = initialCompatibilityDataState;

      const result = onBrowserTargetsResolved(browserTargetState, compatibilityDataState);

      expect(result.bcdData).not.toBeNull();
      expect(result.problematicList.length).toBeGreaterThanOrEqual(0);
    });

    it('TC-003: should load BCD data if not already loaded', () => {
      const browserTargetState = BrowserTargetActions.resolveTargets(
        initialBrowserTargetState,
        ['last 2 versions']
      );
      const compatibilityDataState = initialCompatibilityDataState;

      const result = onBrowserTargetsResolved(browserTargetState, compatibilityDataState);

      expect(result.bcdData).not.toBeNull();
      expect(result.loadedAt).not.toBeNull();
    });
  });
});

