/**
 * CompatibilityData Concept
 *
 * DEPENDENCY MAP:
 *
 * Parents (Files that import this Concept):
 *   - src/synchronizations/browserTargetCompatibility.sync.ts
 *   - src/synchronizations/parserIssue.sync.ts
 *
 * Dependencies (External files that this Concept imports):
 *   - ./state.ts
 *   - ./actions.ts
 *   - ../browserTarget/state.ts
 *
 * Related Documentation:
 *   - Spec: ./compatibilityData.spec.md
 *   - Tests: ./compatibilityData.test.ts
 *   - Synchronizations:
 *     - browserTargetCompatibility: src/synchronizations/browserTargetCompatibility.sync.ts
 *     - parserIssue: src/synchronizations/parserIssue.sync.ts
 */

export * from './state.js';
export * as actions from './actions.js';

