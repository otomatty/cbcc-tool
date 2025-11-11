/**
 * Issue Concept - Actions
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./state.ts
 *   - ../parser/state.ts
 *
 * Related Documentation:
 *   - Spec: ./issue.spec.md
 */

import type { IssueState, Issue } from './state.js';

export const addIssue = (
  state: IssueState,
  issue: Issue
): IssueState => {
  return {
    ...state,
    issues: [...state.issues, issue],
  };
};

export const groupByFile = (state: IssueState): Record<string, Issue[]> => {
  const grouped: Record<string, Issue[]> = {};
  for (const issue of state.issues) {
    const filePath = issue.element.filePath;
    if (!grouped[filePath]) {
      grouped[filePath] = [];
    }
    grouped[filePath].push(issue);
  }
  return grouped;
};

export const filterIssues = (
  state: IssueState,
  predicate: (issue: Issue) => boolean
): Issue[] => {
  return state.issues.filter(predicate);
};

export const getIssues = (state: IssueState): Issue[] => {
  return state.issues;
};

export const getIssueCount = (state: IssueState): number => {
  return state.issues.length;
};

