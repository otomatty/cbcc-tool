# CBCC Tool - クロスブラウザ互換性チェックツール

クロスブラウザ互換性チェックツール (Cross-Browser Compatibility Checker / 略称: CBCC) は、Webアプリケーションのソースコードを静的解析し、指定されたターゲットブラウザとの互換性問題を検出するCLIツールです。

## 概要

特定ブラウザ（主にChrome）でのみ動作確認されてきた既存のWebアプリケーションを、他の主要ブラウザ（Firefox, Safari等）にも対応させる（クロスブラウザ対応）際に、開発者が手動で行っていた非互換コードの特定作業を自動化します。

## 主な機能

- **対話形式UI**: コマンドライン引数なしで実行すると、対話形式で設定を入力可能
- **静的解析**: HTML、CSS、JavaScript/TypeScriptファイルを解析し、非互換な技術要素を検出
- **動的非互換リスト構築**: 指定されたターゲットブラウザに対して、MDN Browser Compat Dataを基に非互換リストを動的に構築
- **複数出力形式**: コンソール、JSON、HTML形式でレポートを出力可能
- **CI/CD連携**: コマンドライン引数による実行で、CI/CD環境での利用が可能

## クイックスタート

```bash
# 対話形式で実行
npx cbcc

# コマンドライン引数で実行
npx cbcc ./src --targets "last 2 versions" --output json
```

## アーキテクチャ

このプロジェクトは、**Legible Software**の原則に従い、ConceptとSynchronizationの構造で設計されています。

### Concept構造

- **CLI Concept**: CLI引数とオプションの解析、対話形式UIの管理
- **BrowserTarget Concept**: ターゲットブラウザの指定と解決
- **CompatibilityData Concept**: MDN Browser Compat Dataの管理、非互換リストの構築
- **Parser Concept**: ソースコードファイルの解析、ASTへの変換
- **Issue Concept**: 検出された問題点の管理
- **Report Concept**: レポートの生成と出力

詳細は [`docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`](./docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md) を参照してください。

## ドキュメント

- **実装要件定義**: [`docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`](./docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md)
- **実装計画**: [`docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`](./docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md)
- **開発ガイドライン**: [`AGENT.md`](./AGENT.md)

## 開発

### セットアップ

```bash
npm install
```

### テスト

```bash
npm test
```

### ビルド

```bash
npm run build
```

## ライセンス

ISC

