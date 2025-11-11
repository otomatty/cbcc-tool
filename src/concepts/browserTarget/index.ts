/**
 * BrowserTarget Concept
 *
 * DEPENDENCY MAP:
 *
 * Parents (Files that import this Concept):
 *   - src/synchronizations/cliBrowserTarget.sync.ts
 *   - src/synchronizations/browserTargetCompatibility.sync.ts
 *
 * Dependencies (External files that this Concept imports):
 *   - ./state.ts
 *   - ./actions.ts
 *
 * Related Documentation:
 *   - Spec: ./browserTarget.spec.md
 *   - Tests: ./browserTarget.test.ts
 *   - Synchronizations:
 *     - cliBrowserTarget: src/synchronizations/cliBrowserTarget.sync.ts
 *     - browserTargetCompatibility: src/synchronizations/browserTargetCompatibility.sync.ts
 */

export * from './state.js';
export * as actions from './actions.js';

