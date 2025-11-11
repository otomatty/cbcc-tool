# BrowserTarget Concept Specification

## Related Files

- Implementation: `src/concepts/browserTarget/index.ts`
- State: `src/concepts/browserTarget/state.ts`
- Actions: `src/concepts/browserTarget/actions.ts`
- Tests: `src/concepts/browserTarget/browserTarget.test.ts`

## Related Documentation

- Issue: `docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`
- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Synchronizations:
  - cliBrowserTarget: `src/synchronizations/cliBrowserTarget.sync.ts`
  - browserTargetCompatibility: `src/synchronizations/browserTargetCompatibility.sync.ts`

## Requirements

### 責務

- ターゲットブラウザの指定と解決
- Browserslistクエリの解決

### 状態構造

```typescript
interface BrowserVersion {
  browser: string;
  version: string;
}

interface BrowserTargetState {
  queries: string[];
  resolved: BrowserVersion[];
  resolvedAt: Date | null;
}
```

### アクション

- `resolveTargets`: Browserslistクエリを解決してブラウザリストを取得
- `normalizeTargets`: ブラウザ指定を正規化
- `getBrowserVersions`: 解決されたブラウザとバージョンのリストを取得

## Test Cases

### TC-001: resolveTargets - 基本的なクエリ解決
- Given: クエリ `['last 2 versions']`
- When: resolveTargetsを実行
- Then: 最新2バージョンのブラウザリストが返される

### TC-002: resolveTargets - 複数クエリの解決
- Given: クエリ `['last 2 versions', 'not dead', 'Safari >= 15']`
- When: resolveTargetsを実行
- Then: すべてのクエリ条件を満たすブラウザリストが返される

### TC-003: normalizeTargets - ブラウザ指定の正規化
- Given: ブラウザ指定 `['Chrome', 'Firefox', 'Safari']`
- When: normalizeTargetsを実行
- Then: Browserslistクエリ形式に正規化される

### TC-004: getBrowserVersions - 解決されたブラウザリストの取得
- Given: BrowserTargetStateに解決済みのブラウザリストが存在
- When: getBrowserVersionsを実行
- Then: 解決されたブラウザとバージョンのリストが返される

