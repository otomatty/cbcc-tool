/**
 * Issue Concept - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./actions.ts
 *   - ./state.ts
 *   - ../parser/state.ts
 *
 * Related Documentation:
 *   - Spec: ./issue.spec.md
 */

import { describe, it, expect } from '@jest/globals';
import * as actions from './actions.js';
import { initialIssueState } from './state.js';
import type { Issue } from './state.js';
import type { ExtractedElement } from '../parser/state.js';

describe('Issue Concept', () => {
  const mockElement: ExtractedElement = {
    category: 'css',
    type: 'property',
    name: 'aspect-ratio',
    filePath: './src/styles.css',
    line: 10,
    column: 5,
  };

  describe('addIssue', () => {
    it('TC-001: should add issue to state', () => {
      const state = initialIssueState;
      const issue: Issue = {
        element: mockElement,
        incompatibleBrowsers: [{ browser: 'firefox', version: '115' }],
        severity: 'error',
        message: 'aspect-ratio is not supported',
      };

      const result = actions.addIssue(state, issue);

      expect(result.issues.length).toBe(1);
      expect(result.issues[0]).toEqual(issue);
    });
  });

  describe('groupByFile', () => {
    it('TC-002: should group issues by file path', () => {
      const state = initialIssueState;
      const issue1: Issue = {
        element: mockElement,
        incompatibleBrowsers: [],
        severity: 'error',
        message: 'Issue 1',
      };
      const issue2: Issue = {
        element: { ...mockElement, filePath: './src/other.css' },
        incompatibleBrowsers: [],
        severity: 'warning',
        message: 'Issue 2',
      };

      const stateWithIssues = actions.addIssue(
        actions.addIssue(state, issue1),
        issue2
      );
      const grouped = actions.groupByFile(stateWithIssues);

      expect(Object.keys(grouped).length).toBe(2);
      expect(grouped['./src/styles.css'].length).toBe(1);
      expect(grouped['./src/other.css'].length).toBe(1);
    });
  });

  describe('filterIssues', () => {
    it('TC-003: should filter issues by predicate', () => {
      const state = initialIssueState;
      const issue1: Issue = {
        element: mockElement,
        incompatibleBrowsers: [],
        severity: 'error',
        message: 'Error issue',
      };
      const issue2: Issue = {
        element: mockElement,
        incompatibleBrowsers: [],
        severity: 'warning',
        message: 'Warning issue',
      };

      const stateWithIssues = actions.addIssue(
        actions.addIssue(state, issue1),
        issue2
      );
      const filtered = actions.filterIssues(
        stateWithIssues,
        (issue) => issue.severity === 'error'
      );

      expect(filtered.length).toBe(1);
      expect(filtered[0].severity).toBe('error');
    });
  });

  describe('getIssues', () => {
    it('TC-004: should return all issues', () => {
      const state = initialIssueState;
      const issue: Issue = {
        element: mockElement,
        incompatibleBrowsers: [],
        severity: 'error',
        message: 'Test issue',
      };

      const stateWithIssue = actions.addIssue(state, issue);
      const issues = actions.getIssues(stateWithIssue);

      expect(issues.length).toBe(1);
      expect(issues[0]).toEqual(issue);
    });
  });

  describe('getIssueCount', () => {
    it('TC-005: should return issue count', () => {
      const state = initialIssueState;
      const issue: Issue = {
        element: mockElement,
        incompatibleBrowsers: [],
        severity: 'error',
        message: 'Test issue',
      };

      const stateWithIssue = actions.addIssue(state, issue);
      const count = actions.getIssueCount(stateWithIssue);

      expect(count).toBe(1);
    });
  });
});

