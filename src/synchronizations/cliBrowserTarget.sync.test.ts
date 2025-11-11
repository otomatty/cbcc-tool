/**
 * CLI to BrowserTarget Synchronization - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./cliBrowserTarget.sync.ts
 *   - ../concepts/cli/state.ts
 *   - ../concepts/browserTarget/state.ts
 *
 * Related Documentation:
 *   - Spec: ./cliBrowserTarget.spec.md
 */

import { describe, it, expect } from '@jest/globals';
import { onCLITargetsSpecified } from './cliBrowserTarget.sync.js';
import { initialCLIState } from '../concepts/cli/state.js';
import { initialBrowserTargetState } from '../concepts/browserTarget/state.js';

describe('CLI to BrowserTarget Synchronization', () => {
  describe('onCLITargetsSpecified', () => {
    it('TC-001: should resolve browser targets from CLI options', () => {
      const cliState = {
        ...initialCLIState,
        options: {
          directory: './src',
          targets: ['last 2 versions'],
          output: 'console' as const,
        },
      };
      const browserTargetState = initialBrowserTargetState;

      const result = onCLITargetsSpecified(cliState, browserTargetState);

      expect(result.queries.length).toBeGreaterThan(0);
      expect(result.resolved.length).toBeGreaterThan(0);
      expect(result.resolvedAt).not.toBeNull();
    });

    it('TC-002: should handle interactive mode with targets', () => {
      const cliState = {
        ...initialCLIState,
        options: {
          directory: './src',
          targets: ['chrome > 115'],
          output: 'json' as const,
        },
        interactive: true,
      };
      const browserTargetState = initialBrowserTargetState;

      const result = onCLITargetsSpecified(cliState, browserTargetState);

      expect(result.queries.length).toBeGreaterThan(0);
      expect(result.resolved.length).toBeGreaterThan(0);
    });

    it('TC-003: should return current state when no targets are specified', () => {
      const cliState = {
        ...initialCLIState,
        options: {
          directory: './src',
          targets: [],
          output: 'console' as const,
        },
      };
      const browserTargetState = initialBrowserTargetState;

      const result = onCLITargetsSpecified(cliState, browserTargetState);

      expect(result).toEqual(browserTargetState);
      expect(result.resolved.length).toBe(0);
    });
  });
});

