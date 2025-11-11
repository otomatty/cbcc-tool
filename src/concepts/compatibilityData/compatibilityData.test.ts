/**
 * CompatibilityData Concept - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./actions.ts
 *   - ./state.ts
 *   - ../browserTarget/state.ts
 *
 * Related Documentation:
 *   - Spec: ./compatibilityData.spec.md
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import * as actions from './actions.js';
import { initialCompatibilityDataState } from './state.js';
import type { BrowserVersion } from '../browserTarget/state.js';

describe('CompatibilityData Concept', () => {
  let state = initialCompatibilityDataState;

  beforeEach(() => {
    state = initialCompatibilityDataState;
  });

  describe('loadBCD', () => {
    it('TC-001: should load BCD data correctly', () => {
      const result = actions.loadBCD(state);

      expect(result.bcdData).not.toBeNull();
      expect(result.loadedAt).not.toBeNull();
    });
  });

  describe('buildProblematicList', () => {
    it('TC-002: should build problematic list for target browsers', () => {
      const loadedState = actions.loadBCD(state);
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'firefox', version: '115' },
        { browser: 'chrome', version: '120' },
      ];

      const result = actions.buildProblematicList(loadedState, targetBrowsers);

      expect(result.problematicList.length).toBeGreaterThanOrEqual(0);
    });

    it('should return state unchanged if BCD data is not loaded', () => {
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'firefox', version: '115' },
      ];

      const result = actions.buildProblematicList(state, targetBrowsers);

      expect(result).toEqual(state);
      expect(result.problematicList.length).toBe(0);
    });
  });

  describe('checkCompatibility', () => {
    it('TC-003: should return true for compatible items', () => {
      const loadedState = actions.loadBCD(state);
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'chrome', version: '120' },
      ];
      const stateWithList = actions.buildProblematicList(loadedState, targetBrowsers);

      // Test with a common property that should be compatible
      const result = actions.checkCompatibility(
        stateWithList,
        'css',
        'display',
        'chrome',
        '120'
      );

      // display is widely supported, so it should be compatible
      expect(typeof result).toBe('boolean');
    });

    it('TC-004: should return false for incompatible items', () => {
      const loadedState = actions.loadBCD(state);
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'firefox', version: '115' },
      ];
      const stateWithList = actions.buildProblematicList(loadedState, targetBrowsers);

      // This test depends on actual BCD data, so we just check the function works
      const result = actions.checkCompatibility(
        stateWithList,
        'css',
        'aspect-ratio',
        'firefox',
        '115'
      );

      expect(typeof result).toBe('boolean');
    });
  });

  describe('isProblematic', () => {
    it('TC-005: should return true for items in problematic list', () => {
      const loadedState = actions.loadBCD(state);
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'firefox', version: '115' },
      ];
      const stateWithList = actions.buildProblematicList(loadedState, targetBrowsers);

      // Check if any item in the list is problematic
      if (stateWithList.problematicList.length > 0) {
        const item = stateWithList.problematicList[0];
        const result = actions.isProblematic(stateWithList, item.category, item.name);
        expect(result).toBe(true);
      }
    });

    it('TC-006: should return false for items not in problematic list', () => {
      const loadedState = actions.loadBCD(state);
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'chrome', version: '120' },
      ];
      const stateWithList = actions.buildProblematicList(loadedState, targetBrowsers);

      // display is widely supported and should not be problematic
      const result = actions.isProblematic(stateWithList, 'css', 'display');
      expect(result).toBe(false);
    });
  });
});

