# CompatibilityData Concept Specification

## Related Files

- Implementation: `src/concepts/compatibilityData/index.ts`
- State: `src/concepts/compatibilityData/state.ts`
- Actions: `src/concepts/compatibilityData/actions.ts`
- Tests: `src/concepts/compatibilityData/compatibilityData.test.ts`

## Related Documentation

- Issue: `docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`
- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Synchronizations:
  - browserTargetCompatibility: `src/synchronizations/browserTargetCompatibility.sync.ts`
  - parserIssue: `src/synchronizations/parserIssue.sync.ts`

## Requirements

### 責務

- MDN Browser Compat Data (BCD) の管理
- 非互換リストの構築

### 状態構造

```typescript
interface ProblematicItem {
  category: 'html' | 'css' | 'javascript' | 'api';
  name: string;
  type: 'element' | 'attribute' | 'property' | 'function' | 'selector' | 'atrule' | 'api';
  incompatibleBrowsers: BrowserVersion[];
  mdnUrl?: string;
}

interface CompatibilityDataState {
  bcdData: any | null;
  problematicList: ProblematicItem[];
  loadedAt: Date | null;
}
```

### アクション

- `loadBCD`: BCDデータを読み込む
- `buildProblematicList`: ターゲットブラウザに対して非互換な技術要素のリストを構築
- `checkCompatibility`: 特定の技術要素がターゲットブラウザで互換性があるかチェック
- `isProblematic`: 技術要素が要注意リストに含まれているかチェック

## Test Cases

### TC-001: loadBCD - BCDデータの読み込み
- Given: BCDパッケージが利用可能
- When: loadBCDを実行
- Then: BCDデータが正しく読み込まれ、loadedAtが設定される

### TC-002: buildProblematicList - 非互換リストの構築
- Given: BCDデータが読み込まれ、ターゲットブラウザが指定されている
- When: buildProblematicListを実行
- Then: ターゲットブラウザで非互換な技術要素のリストが構築される

### TC-003: checkCompatibility - 互換性チェック（互換性あり）
- Given: 技術要素 'aspect-ratio' とターゲットブラウザ 'Chrome 120'
- When: checkCompatibilityを実行
- Then: trueが返される（互換性あり）

### TC-004: checkCompatibility - 互換性チェック（非互換）
- Given: 技術要素 'aspect-ratio' とターゲットブラウザ 'Firefox 115'
- When: checkCompatibilityを実行
- Then: falseが返される（非互換）

### TC-005: isProblematic - 要注意リストへの含まれているかチェック
- Given: 技術要素 'aspect-ratio' が要注意リストに含まれている
- When: isProblematicを実行
- Then: trueが返される

### TC-006: isProblematic - 要注意リストに含まれていない場合
- Given: 技術要素 'display' が要注意リストに含まれていない
- When: isProblematicを実行
- Then: falseが返される

