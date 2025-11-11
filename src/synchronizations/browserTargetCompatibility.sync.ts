/**
 * BrowserTarget to CompatibilityData Synchronization
 *
 * DEPENDENCY MAP:
 *
 * Concepts (Concept files that this synchronization imports):
 *   ├─ src/concepts/browserTarget/index.ts
 *   └─ src/concepts/compatibilityData/index.ts
 *
 * Related Documentation:
 *   ├─ Spec: ./browserTargetCompatibility.spec.md
 *   ├─ Tests: ./browserTargetCompatibility.sync.test.ts
 *   └─ Related Concepts:
 *       ├─ BrowserTarget: src/concepts/browserTarget/browserTarget.spec.md
 *       └─ CompatibilityData: src/concepts/compatibilityData/compatibilityData.spec.md
 */

import type * as BrowserTargetConcept from '../concepts/browserTarget/index.js';
import type * as CompatibilityDataConcept from '../concepts/compatibilityData/index.js';
import * as CompatibilityDataActions from '../concepts/compatibilityData/actions.js';

/**
 * when: BrowserTarget Conceptのターゲットが解決されたら
 * then: CompatibilityData ConceptのbuildProblematicListアクションを呼び出す
 */
export const onBrowserTargetsResolved = (
  browserTargetState: BrowserTargetConcept.BrowserTargetState,
  compatibilityDataState: CompatibilityDataConcept.CompatibilityDataState
): CompatibilityDataConcept.CompatibilityDataState => {
  // BCDデータが読み込まれていない場合は、先に読み込む
  if (!compatibilityDataState.bcdData) {
    const loadedState = CompatibilityDataActions.loadBCD(compatibilityDataState);
    return CompatibilityDataActions.buildProblematicList(
      loadedState,
      browserTargetState.resolved
    );
  }

  // BrowserTarget Conceptの解決結果を基に、非互換リストを構築
  return CompatibilityDataActions.buildProblematicList(
    compatibilityDataState,
    browserTargetState.resolved
  );
};

