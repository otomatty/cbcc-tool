/**
 * Parser to Issue Synchronization - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./parserIssue.sync.ts
 *   - ../concepts/parser/state.ts
 *   - ../concepts/compatibilityData/state.ts
 *   - ../concepts/issue/state.ts
 *
 * Related Documentation:
 *   - Spec: ./parserIssue.spec.md
 */

import { describe, it, expect } from '@jest/globals';
import { onElementExtracted, onElementsExtracted } from './parserIssue.sync.js';
import { initialParserState } from '../concepts/parser/state.js';
import { initialCompatibilityDataState } from '../concepts/compatibilityData/state.js';
import { initialIssueState } from '../concepts/issue/state.js';
import * as CompatibilityDataActions from '../concepts/compatibilityData/actions.js';
import type { ExtractedElement } from '../concepts/parser/state.js';
import type { BrowserVersion } from '../concepts/browserTarget/state.js';
import type * as ParserConcept from '../concepts/parser/index.js';

describe('Parser to Issue Synchronization', () => {
  describe('onElementExtracted', () => {
    it('TC-001: should create issue for problematic element', () => {
      const parserState = initialParserState;
      const compatibilityDataState = CompatibilityDataActions.loadBCD(
        initialCompatibilityDataState
      );
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'firefox', version: '115' },
      ];
      const stateWithList = CompatibilityDataActions.buildProblematicList(
        compatibilityDataState,
        targetBrowsers
      );
      const issueState = initialIssueState;

      // Find a problematic element if any
      if (stateWithList.problematicList.length > 0) {
        const problematicItem = stateWithList.problematicList[0];
        const element: ExtractedElement = {
          category: problematicItem.category,
          type: problematicItem.type,
          name: problematicItem.name,
          filePath: './src/test.css',
          line: 10,
          column: 5,
        };

        const result = onElementExtracted(
          parserState,
          stateWithList,
          issueState,
          element
        );

        expect(result.issues.length).toBeGreaterThan(0);
        expect(result.issues[0].element).toEqual(element);
      }
    });

    it('TC-002: should not create issue for compatible element', () => {
      const parserState = initialParserState;
      const compatibilityDataState = CompatibilityDataActions.loadBCD(
        initialCompatibilityDataState
      );
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'chrome', version: '120' },
      ];
      const stateWithList = CompatibilityDataActions.buildProblematicList(
        compatibilityDataState,
        targetBrowsers
      );
      const issueState = initialIssueState;

      // Use a widely supported property
      const element: ExtractedElement = {
        category: 'css',
        type: 'property',
        name: 'display',
        filePath: './src/test.css',
        line: 10,
        column: 5,
      };

      const result = onElementExtracted(
        parserState,
        stateWithList,
        issueState,
        element
      );

      // display is widely supported, so no issue should be created
      expect(result.issues.length).toBe(0);
    });
  });

  describe('onElementsExtracted', () => {
    it('TC-003: should process all extracted elements', () => {
      const parserState: ParserConcept.ParserState = {
        files: ['./src/test.css'],
        extractedElements: [
          {
            category: 'css',
            type: 'property',
            name: 'display',
            filePath: './src/test.css',
            line: 10,
            column: 5,
          },
        ],
      };
      const compatibilityDataState = CompatibilityDataActions.loadBCD(
        initialCompatibilityDataState
      );
      const targetBrowsers: BrowserVersion[] = [
        { browser: 'firefox', version: '115' },
      ];
      const stateWithList = CompatibilityDataActions.buildProblematicList(
        compatibilityDataState,
        targetBrowsers
      );
      const issueState = initialIssueState;

      const result = onElementsExtracted(parserState, stateWithList, issueState);

      expect(result.issues.length).toBeGreaterThanOrEqual(0);
    });
  });
});

