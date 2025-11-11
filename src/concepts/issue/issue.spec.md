# Issue Concept Specification

## Related Files

- Implementation: `src/concepts/issue/index.ts`
- State: `src/concepts/issue/state.ts`
- Actions: `src/concepts/issue/actions.ts`
- Tests: `src/concepts/issue/issue.test.ts`

## Related Documentation

- Issue: `docs/01_issues/open/2025_11/202501111_01_cbcc-project-requirements.md`
- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Synchronizations:
  - parserIssue: `src/synchronizations/parserIssue.sync.ts`
  - issueReport: `src/synchronizations/issueReport.sync.ts`

## Requirements

### 責務

- 検出された互換性問題の管理
- 問題点の位置情報とメタデータの保持
- 問題点の検索・フィルタリング機能の提供

### 状態構造

```typescript
interface Issue {
  element: ExtractedElement;
  incompatibleBrowsers: Array<{ browser: string; version: string }>;
  severity: 'error' | 'warning';
  message: string;
  mdnUrl?: string;
}

interface IssueState {
  issues: Issue[];
}
```

`ExtractedElement`は`Parser` Conceptで定義されており、以下の情報を含みます：

```typescript
interface ExtractedElement {
  category: 'html' | 'css' | 'javascript';
  type: 'element' | 'attribute' | 'property' | 'function' | 'selector' | 'atrule' | 'api';
  name: string;
  filePath: string;
  line: number;
  column: number;
}
```

### アクション

#### `addIssue(state: IssueState, issue: Issue): IssueState`
新しい問題点をIssueStateに追加します。

**パラメータ:**
- `state`: 現在のIssueState
- `issue`: 追加するIssueオブジェクト

**戻り値:**
- 新しいIssueが追加された新しいIssueState

**動作:**
- 既存のissues配列に新しいissueを追加した新しいstateを返す
- 元のstateは変更しない（イミュータブル）

#### `groupByFile(state: IssueState): Record<string, Issue[]>`
問題点をファイルパスごとにグループ化します。

**パラメータ:**
- `state`: IssueState

**戻り値:**
- ファイルパスをキー、そのファイルの問題点の配列を値とするオブジェクト

**動作:**
- すべてのissueを`element.filePath`でグループ化
- ファイルパスごとに配列を作成

#### `filterIssues(state: IssueState, predicate: (issue: Issue) => boolean): Issue[]`
指定された条件で問題点をフィルタリングします。

**パラメータ:**
- `state`: IssueState
- `predicate`: フィルタリング条件を定義する関数

**戻り値:**
- 条件に一致する問題点の配列

**動作:**
- predicate関数が`true`を返すissueのみを含む配列を返す
- 例: `severity === 'error'`、特定のファイルパス、特定のブラウザなどでフィルタリング可能

#### `getIssues(state: IssueState): Issue[]`
すべての問題点を取得します。

**パラメータ:**
- `state`: IssueState

**戻り値:**
- すべての問題点の配列

**動作:**
- state内のすべてのissuesをそのまま返す

#### `getIssueCount(state: IssueState): number`
問題点の総数を取得します。

**パラメータ:**
- `state`: IssueState

**戻り値:**
- 問題点の数（整数）

**動作:**
- `state.issues.length`を返す

## Test Cases

### TC-001: addIssue - 問題点の追加
- **Given**: 空のIssueStateと新しいIssueオブジェクト
- **When**: `addIssue(state, issue)`を実行
- **Then**: 
  - IssueStateのissues配列の長さが1になる
  - 追加されたissueが配列に含まれる
  - 元のstateは変更されない（イミュータブル）

### TC-002: groupByFile - ファイルごとのグループ化
- **Given**: 複数のファイルにまたがる問題点が存在するIssueState
- **When**: `groupByFile(state)`を実行
- **Then**: 
  - ファイルパスをキーとしてグループ化されたオブジェクトが返される
  - 各ファイルパスに対応する問題点の配列が正しくグループ化される
  - 異なるファイルの問題点が正しく分離される

### TC-003: filterIssues - 条件でフィルタリング
- **Given**: 複数の問題点が存在するIssueState（severityが'error'と'warning'の両方を含む）
- **When**: `filterIssues(state, (issue) => issue.severity === 'error')`を実行
- **Then**: 
  - severityが'error'の問題点のみが返される
  - フィルタリング条件に一致しない問題点は含まれない

### TC-004: getIssues - すべての問題点の取得
- **Given**: 複数の問題点が存在するIssueState
- **When**: `getIssues(state)`を実行
- **Then**: 
  - すべての問題点が配列として返される
  - 返される配列の長さがstate.issues.lengthと一致する

### TC-005: getIssueCount - 問題点の数の取得
- **Given**: 1つの問題点が存在するIssueState
- **When**: `getIssueCount(state)`を実行
- **Then**: 1が返される

## 使用例

### 基本的な使用

```typescript
import { initialIssueState } from './state.js';
import * as IssueActions from './actions.js';
import type { Issue } from './state.js';
import type { ExtractedElement } from '../parser/state.js';

// 問題点を作成
const element: ExtractedElement = {
  category: 'css',
  type: 'property',
  name: 'aspect-ratio',
  filePath: './src/styles.css',
  line: 10,
  column: 5,
};

const issue: Issue = {
  element,
  incompatibleBrowsers: [{ browser: 'firefox', version: '115' }],
  severity: 'error',
  message: 'CSS property aspect-ratio is not supported in Firefox 115',
  mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio',
};

// 問題点を追加
let state = IssueActions.addIssue(initialIssueState, issue);

// ファイルごとにグループ化
const grouped = IssueActions.groupByFile(state);

// エラーのみをフィルタリング
const errors = IssueActions.filterIssues(state, (issue) => issue.severity === 'error');

// 問題点の数を取得
const count = IssueActions.getIssueCount(state);
```

## 設計上の考慮事項

### イミュータビリティ
- すべてのアクションは新しいstateオブジェクトを返し、元のstateを変更しない
- これにより、状態の履歴管理やデバッグが容易になる

### ExtractedElementとの関係
- Issueは`ExtractedElement`への参照を含む
- 位置情報（filePath, line, column）は`ExtractedElement`から取得される
- これにより、Parser ConceptとIssue Conceptの責務が明確に分離される

### Severityの扱い
- `severity`は`'error'`または`'warning'`のいずれか
- レポート生成時に異なる表示や処理が可能
- 将来的にカスタマイズ可能なseverityレベルを追加することも検討可能

