# CBCC Tool ドキュメント

このディレクトリには、CBCC Toolプロジェクトの開発ドキュメントが含まれています。

## ディレクトリ構造

```
docs/
├── 00_prompts/              # AI・開発者への指示書
│   └── AGENT.md             # プロジェクトルートに配置
├── 01_issues/               # 問題・要件定義
│   ├── open/                # 未解決のIssue
│   │   └── 2025_01/
│   │       └── 20251111_01_cbcc-project-requirements.md
│   └── resolved/            # 解決済みのIssue
├── 02_research/             # 技術選定・調査結果
├── 03_plans/                # 段階的な実装計画
│   └── cbcc-tool/
│       └── 20251111_01_implementation-plan.md
└── 05_logs/                 # 作業記録
    └── YYYY_MM/
        └── YYYYMMDD/
```

## ドキュメントの種類

### 1. Issue（問題・要件）
プロジェクトの要件定義やバグ報告を記述します。

- **場所**: `docs/01_issues/open/YYYY_MM/`
- **命名規則**: `YYYYMMDD_{issue-name}.md`
- **例**: `20251111_01_cbcc-project-requirements.md`

### 2. Research（技術調査）
技術選定や調査結果を記述します。

- **場所**: `docs/02_research/YYYY_MM/`
- **命名規則**: `YYYYMMDD_{research-name}.md`

### 3. Plan（実装計画）
段階的な実装計画を記述します。

- **場所**: `docs/03_plans/{feature-name}/`
- **命名規則**: `YYYYMMDD_{plan-name}.md`
- **例**: `cbcc-tool/20251111_01_implementation-plan.md`

### 4. Log（作業ログ）
実装作業の記録を記述します。

- **場所**: `docs/05_logs/YYYY_MM/YYYYMMDD/`
- **命名規則**: `{log-name}.md`

## Concept/Synchronizationの仕様書

各ConceptとSynchronizationの仕様書は、実装ファイルと同じディレクトリに配置されます。

### Concept仕様書
- **場所**: `src/concepts/{concept-name}/{concept-name}.spec.md`
- **例**: `src/concepts/cli/cli.spec.md`

### Synchronization仕様書
- **場所**: `src/synchronizations/{name}.spec.md`
- **例**: `src/synchronizations/cliBrowserTarget.spec.md`

## ドキュメントの更新ルール

実装ファイルを修正したら、必ず関連ドキュメントも更新してください：

1. `.spec.md`の「Requirements」セクションを更新
2. `.spec.md`の「Test Cases」に新規テストケースを追加
3. `.test.ts`に対応するテストを追加
4. DEPENDENCY MAPを更新
5. 実装計画の進捗状況を更新（存在する場合）
6. 作業ログを記録（大きな変更の場合）

詳細は [`AGENT.md`](../AGENT.md) を参照してください。

