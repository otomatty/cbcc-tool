/**
 * Issue Concept
 *
 * DEPENDENCY MAP:
 *
 * Parents (Files that import this Concept):
 *   - src/synchronizations/parserIssue.sync.ts
 *   - src/synchronizations/issueReport.sync.ts
 *
 * Dependencies (External files that this Concept imports):
 *   - ./state.ts
 *   - ./actions.ts
 *   - ../parser/state.ts
 *
 * Related Documentation:
 *   - Spec: ./issue.spec.md
 *   - Tests: ./issue.test.ts
 *   - Synchronizations:
 *     - parserIssue: src/synchronizations/parserIssue.sync.ts
 *     - issueReport: src/synchronizations/issueReport.sync.ts
 */

export * from './state.js';
export * as actions from './actions.js';

