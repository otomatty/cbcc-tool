/**
 * Parser Concept
 *
 * DEPENDENCY MAP:
 *
 * Parents (Files that import this Concept):
 *   - src/synchronizations/parserIssue.sync.ts
 *
 * Dependencies (External files that this Concept imports):
 *   - ./state.ts
 *   - ./actions.ts
 *
 * Related Documentation:
 *   - Spec: ./parser.spec.md
 *   - Tests: ./parser.test.ts
 *   - Synchronizations:
 *     - parserIssue: src/synchronizations/parserIssue.sync.ts
 */

export * from './state.js';
export * as actions from './actions.js';

