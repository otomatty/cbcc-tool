# BrowserTarget to CompatibilityData Synchronization Specification

## Related Files

- Implementation: `src/synchronizations/browserTargetCompatibility.sync.ts`
- Tests: `src/synchronizations/browserTargetCompatibility.sync.test.ts`

## Related Documentation

- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Related Concepts:
  - BrowserTarget: `src/concepts/browserTarget/browserTarget.spec.md`
  - CompatibilityData: `src/concepts/compatibilityData/compatibilityData.spec.md`

## Requirements

### 責務

BrowserTarget Conceptの解決結果を基に、CompatibilityData Conceptの非互換リストを構築する。

### 連携ルール

**when:** BrowserTarget Conceptのターゲットが解決されたら  
**then:** CompatibilityData ConceptのbuildProblematicListアクションを呼び出す

### 状態

このSynchronizationは状態を持たない純粋関数として実装される。

## Test Cases

### TC-001: ブラウザターゲット解決後の非互換リスト構築
- Given: BrowserTargetStateに解決済みのブラウザリストが存在
- When: onBrowserTargetsResolvedを実行
- Then: CompatibilityData ConceptのbuildProblematicListアクションが呼び出され、非互換リストが構築される

### TC-002: 複数ブラウザターゲットでの非互換リスト構築
- Given: BrowserTargetStateに複数のブラウザ（Chrome, Firefox, Safari）が解決されている
- When: onBrowserTargetsResolvedを実行
- Then: すべてのブラウザで非互換な技術要素がリストに含まれる

### TC-003: BCDデータ未読み込み時の処理
- Given: CompatibilityDataStateにBCDデータが読み込まれていない
- When: onBrowserTargetsResolvedを実行
- Then: エラーが発生するか、BCDデータの読み込みが先に実行される

