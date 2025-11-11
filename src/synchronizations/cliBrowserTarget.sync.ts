/**
 * CLI to BrowserTarget Synchronization
 *
 * DEPENDENCY MAP:
 *
 * Concepts (Concept files that this synchronization imports):
 *   ├─ src/concepts/cli/index.ts
 *   └─ src/concepts/browserTarget/index.ts
 *
 * Related Documentation:
 *   ├─ Spec: ./cliBrowserTarget.spec.md
 *   ├─ Tests: ./cliBrowserTarget.sync.test.ts
 *   └─ Related Concepts:
 *       ├─ CLI: src/concepts/cli/cli.spec.md
 *       └─ BrowserTarget: src/concepts/browserTarget/browserTarget.spec.md
 */

import type * as CLIConcept from '../concepts/cli/index.js';
import type * as BrowserTargetConcept from '../concepts/browserTarget/index.js';
import * as BrowserTargetActions from '../concepts/browserTarget/actions.js';

/**
 * when: CLI引数または対話形式でブラウザターゲットが指定されたら
 * then: BrowserTarget ConceptのresolveTargetsアクションを呼び出す
 */
export const onCLITargetsSpecified = (
  cliState: CLIConcept.CLIState,
  browserTargetState: BrowserTargetConcept.BrowserTargetState
): BrowserTargetConcept.BrowserTargetState => {
  // CLIオプションからターゲットを取得
  const targets = cliState.options.targets;

  // ターゲットが指定されていない場合は、現在の状態を返す
  if (targets.length === 0) {
    return browserTargetState;
  }

  // ターゲットを正規化
  const normalizedTargets = BrowserTargetActions.normalizeTargets(targets);

  // BrowserTarget ConceptのresolveTargetsアクションを呼び出す
  return BrowserTargetActions.resolveTargets(browserTargetState, normalizedTargets);
};

