/**
 * Issue Concept - State
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ../parser/state.ts
 *
 * Related Documentation:
 *   - Spec: ./issue.spec.md
 */

import type { ExtractedElement } from '../parser/state.js';

export interface Issue {
  element: ExtractedElement;
  incompatibleBrowsers: Array<{ browser: string; version: string }>;
  severity: 'error' | 'warning';
  message: string;
  mdnUrl?: string;
}

export interface IssueState {
  issues: Issue[];
}

export const initialIssueState: IssueState = {
  issues: [],
};

