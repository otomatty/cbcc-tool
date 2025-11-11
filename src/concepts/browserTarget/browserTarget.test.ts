/**
 * BrowserTarget Concept - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./actions.ts
 *   - ./state.ts
 *
 * Related Documentation:
 *   - Spec: ./browserTarget.spec.md
 */

import { describe, it, expect } from '@jest/globals';
import * as actions from './actions.js';
import { initialBrowserTargetState } from './state.js';

describe('BrowserTarget Concept', () => {
  describe('resolveTargets', () => {
    it('TC-001: should resolve basic query correctly', () => {
      const state = initialBrowserTargetState;
      const queries = ['last 2 versions'];

      const result = actions.resolveTargets(state, queries);

      expect(result.queries).toEqual(queries);
      expect(result.resolved.length).toBeGreaterThan(0);
      expect(result.resolvedAt).not.toBeNull();
      expect(result.resolved[0]).toHaveProperty('browser');
      expect(result.resolved[0]).toHaveProperty('version');
    });

    it('TC-002: should resolve multiple queries correctly', () => {
      const state = initialBrowserTargetState;
      const queries = ['last 2 versions', 'not dead', 'Safari >= 15'];

      const result = actions.resolveTargets(state, queries);

      expect(result.queries).toEqual(queries);
      expect(result.resolved.length).toBeGreaterThan(0);
      expect(result.resolvedAt).not.toBeNull();
    });
  });

  describe('normalizeTargets', () => {
    it('TC-003: should normalize browser names to browserslist format', () => {
      const targets = ['Chrome', 'Firefox', 'Safari'];

      const result = actions.normalizeTargets(targets);

      expect(result.length).toBe(3);
      expect(result[0]).toContain('chrome');
      expect(result[1]).toContain('firefox');
      expect(result[2]).toContain('safari');
    });

    it('should keep browserslist queries as-is', () => {
      const targets = ['last 2 versions', 'not dead'];

      const result = actions.normalizeTargets(targets);

      expect(result).toEqual(targets);
    });
  });

  describe('getBrowserVersions', () => {
    it('TC-004: should return resolved browser versions', () => {
      const state = {
        ...initialBrowserTargetState,
        resolved: [
          { browser: 'chrome', version: '120' },
          { browser: 'firefox', version: '121' },
        ],
        resolvedAt: new Date(),
      };

      const result = actions.getBrowserVersions(state);

      expect(result).toEqual(state.resolved);
      expect(result.length).toBe(2);
    });
  });
});

