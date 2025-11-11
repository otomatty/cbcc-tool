# 実装計画: クロスブラウザ互換性チェックツール (CBCC)

**作成日**: 2025-11-11  
**ステータス**: Completed  
**関連Issue**: `docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`

## 概要

このドキュメントは、クロスブラウザ互換性チェックツール (CBCC) の実装計画を記述します。Legible Softwareの原則に従い、ConceptとSynchronizationの構造で設計します。

## アーキテクチャ設計

### Concept構造

以下のConceptを定義します：

#### 1. CLI Concept (`src/concepts/cli/`)
**責務:**
- CLI引数とオプションの解析
- 対話形式UIの管理
- 設定ファイルの読み込み

**状態:**
- CLI引数とオプションの値
- 対話形式でのユーザー入力値
- 設定ファイルの内容

**アクション:**
- `parseArgs`: コマンドライン引数を解析
- `promptUser`: 対話形式でユーザーに入力を促す
- `loadConfig`: 設定ファイルを読み込む
- `mergeConfig`: CLIオプションと設定ファイルをマージ

**CLIオプション:**
- `--targets` / `-t`: ターゲットブラウザ（Browserslistクエリ）
- `--output` / `-o`: 出力形式（console, json, html）
- `--output-path` / `-p`: 出力ファイルパス（json/html形式の場合）
- `--config` / `-c`: 設定ファイルパス

#### 2. BrowserTarget Concept (`src/concepts/browserTarget/`)
**責務:**
- ターゲットブラウザの指定と解決
- Browserslistクエリの解決

**状態:**
- ターゲットブラウザのリスト
- 解決されたブラウザとバージョンの詳細情報

**アクション:**
- `resolveTargets`: Browserslistクエリを解決してブラウザリストを取得
- `normalizeTargets`: ブラウザ指定を正規化

#### 3. CompatibilityData Concept (`src/concepts/compatibilityData/`)
**責務:**
- MDN Browser Compat Data (BCD) の管理
- 非互換リストの構築

**状態:**
- BCDデータのキャッシュ
- 要注意技術要素リスト（Problematic Items List）

**アクション:**
- `loadBCD`: BCDデータを読み込む
- `buildProblematicList`: ターゲットブラウザに対して非互換な技術要素のリストを構築
- `checkCompatibility`: 特定の技術要素がターゲットブラウザで互換性があるかチェック

#### 4. Parser Concept (`src/concepts/parser/`)
**責務:**
- ソースコードファイルの解析
- ASTへの変換とトラバース

**状態:**
- 解析対象ファイルのリスト
- 解析結果（抽出された技術要素）

**アクション:**
- `parseHTML`: HTMLファイルを解析して技術要素を抽出
- `parseCSS`: CSSファイルを解析して技術要素を抽出
- `parseJS`: JavaScript/TypeScriptファイルを解析して技術要素を抽出
- `extractElements`: ASTから技術要素を抽出

#### 5. Issue Concept (`src/concepts/issue/`)
**責務:**
- 検出された問題点の管理
- 問題点の位置情報とメタデータの保持

**状態:**
- 検出された問題点のリスト
- 各問題点の詳細情報（ファイルパス、行番号、列番号、技術要素名、問題種別など）

**アクション:**
- `addIssue`: 新しい問題点を追加
- `groupByFile`: ファイルごとに問題点をグループ化
- `filterIssues`: 問題点をフィルタリング

#### 6. Report Concept (`src/concepts/report/`)
**責務:**
- レポートの生成と出力
- 複数の出力形式（console, JSON, HTML）のサポート

**状態:**
- レポートの内容
- 出力形式の設定

**アクション:**
- `generateConsoleReport`: コンソール形式のレポートを生成
- `generateJSONReport`: JSON形式のレポートを生成
- `generateHTMLReport`: HTML形式のレポートを生成
- `outputReport`: レポートを出力

### Synchronization構造

以下のSynchronizationを定義します：

#### 1. CLI to BrowserTarget (`src/synchronizations/cliBrowserTarget.sync.ts`)
**責務:**
- CLI Conceptからブラウザターゲット情報を取得し、BrowserTarget Conceptに反映

**when:** CLI引数または対話形式でブラウザターゲットが指定されたら  
**then:** BrowserTarget ConceptのresolveTargetsアクションを呼び出す

#### 2. BrowserTarget to CompatibilityData (`src/synchronizations/browserTargetCompatibility.sync.ts`)
**責務:**
- BrowserTarget Conceptの解決結果を基に、CompatibilityData Conceptの非互換リストを構築

**when:** BrowserTarget Conceptのターゲットが解決されたら  
**then:** CompatibilityData ConceptのbuildProblematicListアクションを呼び出す

#### 3. Parser to Issue (`src/synchronizations/parserIssue.sync.ts`)
**責務:**
- Parser Conceptで抽出された技術要素を、CompatibilityData Conceptの非互換リストと照合し、問題点をIssue Conceptに追加

**when:** Parser Conceptで技術要素が抽出されたら  
**where:** 抽出された技術要素がCompatibilityData Conceptの非互換リストに含まれている場合  
**then:** Issue ConceptのaddIssueアクションを呼び出す

#### 4. Issue to Report (`src/synchronizations/issueReport.sync.ts`)
**責務:**
- Issue Conceptの検出された問題点を基に、Report Conceptでレポートを生成

**when:** Issue Conceptに問題点が追加されたら  
**then:** Report ConceptのgenerateReportアクションを呼び出し、指定された形式で出力

## 実装フェーズ

### Phase 1: 基盤構築
1. プロジェクト構造のセットアップ
2. CLI Conceptの実装
3. BrowserTarget Conceptの実装
4. 基本的なSynchronizationの実装

### Phase 2: 解析機能の実装
1. Parser Conceptの実装（HTML/CSS/JS）
2. CompatibilityData Conceptの実装
3. Parser to Issue Synchronizationの実装

### Phase 3: レポート機能の実装（完了）
1. ✅ CLI ConceptにoutputPathオプションを追加
2. ✅ Report Conceptの実装（console/JSON/HTML形式レポート生成）
3. ✅ Issue to Report Synchronizationの実装

### Phase 4: 統合とテスト（完了）
1. ✅ メイン処理フローの実装（全Synchronization統合）
2. ⏳ E2Eテストの実装（今後のタスク）
3. ⏳ パフォーマンス最適化（今後のタスク）

## 実装順序

1. **CLI Concept** → `src/concepts/cli/`
2. **BrowserTarget Concept** → `src/concepts/browserTarget/`
3. **CLI to BrowserTarget Synchronization** → `src/synchronizations/cliBrowserTarget.sync.ts`
4. **CompatibilityData Concept** → `src/concepts/compatibilityData/`
5. **BrowserTarget to CompatibilityData Synchronization** → `src/synchronizations/browserTargetCompatibility.sync.ts`
6. **Parser Concept** → `src/concepts/parser/`
7. **Issue Concept** → `src/concepts/issue/`
8. **Parser to Issue Synchronization** → `src/synchronizations/parserIssue.sync.ts`
9. **Report Concept** → `src/concepts/report/`
10. **Issue to Report Synchronization** → `src/synchronizations/issueReport.sync.ts`

## テスト戦略

各ConceptとSynchronizationについて、以下を実装：

- **Concept単体テスト**: 各Conceptのactionsが正しく動作することをテスト
- **Synchronizationテスト**: 複数のConceptの状態をインプットとして、連携後の状態が期待通りか検証
- **E2Eテスト**: 実際のサンプルコードに対してCLIツールを実行し、期待通りのレポートが生成されることを検証

## 関連ドキュメント

- Issue: `docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`
- Concept Specs:
  - CLI: `src/concepts/cli/cli.spec.md`
  - BrowserTarget: `src/concepts/browserTarget/browserTarget.spec.md`
  - CompatibilityData: `src/concepts/compatibilityData/compatibilityData.spec.md`
  - Parser: `src/concepts/parser/parser.spec.md`
  - Issue: `src/concepts/issue/issue.spec.md`
  - Report: `src/concepts/report/report.spec.md`

