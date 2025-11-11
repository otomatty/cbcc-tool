/**
 * CLI Concept
 *
 * DEPENDENCY MAP:
 *
 * Parents (Files that import this Concept):
 *   - src/synchronizations/cliBrowserTarget.sync.ts
 *   - src/main.ts
 *
 * Dependencies (External files that this Concept imports):
 *   - ./state.ts
 *   - ./actions.ts
 *
 * Related Documentation:
 *   - Spec: ./cli.spec.md
 *   - Tests: ./cli.test.ts
 *   - Synchronizations:
 *     - cliBrowserTarget: src/synchronizations/cliBrowserTarget.sync.ts
 */

export * from './state.js';
export * as actions from './actions.js';

