# CBCC Tool 使い方ガイド

CBCC Tool（Cross-Browser Compatibility Checker）は、Webアプリケーションのソースコードを静的解析し、指定されたターゲットブラウザとの互換性問題を検出するCLIツールです。

## 目次

- [インストール](#インストール)
- [基本的な使い方](#基本的な使い方)
- [コマンドラインオプション](#コマンドラインオプション)
- [設定ファイル](#設定ファイル)
- [出力形式](#出力形式)
- [CI/CDでの利用](#cicdでの利用)
- [トラブルシューティング](#トラブルシューティング)

## インストール

### ローカル開発環境でのインストール

プロジェクトをクローンまたはダウンロードした後、以下の手順でインストールします：

```bash
# 依存関係のインストール
npm install

# ビルド
npm run build

# グローバルにリンク（開発用）
npm link
```

`npm link` を実行すると、`cbcc` コマンドがグローバルに利用可能になります。

### ローカルパスから直接インストール

プロジェクトのディレクトリから直接グローバルインストールすることもできます：

```bash
# プロジェクトディレクトリに移動
cd /path/to/cbcc-tool

# ビルド
npm run build

# グローバルインストール
npm install -g .
```

### Gitリポジトリからインストール

GitHubなどのリポジトリから直接インストールする場合：

```bash
npm install -g git+https://github.com/your-username/cbcc-tool.git
```

または、特定のブランチやタグを指定する場合：

```bash
npm install -g git+https://github.com/your-username/cbcc-tool.git#branch-name
npm install -g git+https://github.com/your-username/cbcc-tool.git#v1.0.0
```

### 直接実行（開発中）

開発中や一時的な使用の場合、ビルド後に直接実行することもできます：

```bash
# ビルド
npm run build

# 直接実行
node dist/main.js ./src --targets "last 2 versions"
```

または、npmスクリプト経由で実行：

```bash
npm run build
npm start -- ./src --targets "last 2 versions"
```

### npmレジストリからインストール（将来）

パッケージがnpmレジストリに公開されている場合：

```bash
npm install -g cbcc-tool
```

公開後は、`npx` でも実行可能になります：

```bash
npx cbcc
```

## 基本的な使い方

### 対話形式での実行

コマンドライン引数を指定せずに実行すると、対話形式で設定を入力できます：

```bash
cbcc
```

対話形式では、以下の項目を順番に入力します：

1. **解析対象ディレクトリ**: 解析したいディレクトリのパス（例: `./src`）
2. **ターゲットブラウザ**: Chrome、Firefox、Safari、Edgeから選択（複数選択可）
3. **ブラウザバージョン指定**: Browserslistクエリ形式（例: `last 2 versions`, `> 115`, `ESR`）
4. **出力形式**: コンソール、JSONファイル、HTMLファイルから選択
5. **出力ファイルパス**: JSON/HTML形式を選択した場合、出力先のパス（省略可）

### コマンドライン引数での実行

すべての設定をコマンドライン引数で指定して実行できます：

```bash
cbcc ./src --targets "firefox 115" "safari 15" --output json --output-path report.json
```

## コマンドラインオプション

### 必須引数

- `<directory>`: 解析対象のディレクトリパス

### オプション

| オプション | 短縮形 | 説明 | デフォルト値 |
|-----------|--------|------|------------|
| `--targets <browsers...>` | `-t` | ターゲットブラウザ（Browserslistクエリ）。複数指定可能 | なし（対話形式に切り替わる） |
| `--output <type>` | `-o` | 出力形式: `console`, `json`, `html` | `console` |
| `--output-path <path>` | `-p` | 出力ファイルパス（json/html形式の場合） | タイムスタンプ付きファイル名 |
| `--config <path>` | `-c` | 設定ファイルのパス | `cbcc.config.json` または `.cbcc.config.json` |

### 使用例

```bash
# 基本的な使い方（コンソール出力）
cbcc ./src --targets "last 2 versions"

# 特定のブラウザバージョンを指定
cbcc ./src --targets "firefox 115" "safari 15"

# JSON形式でレポートを出力
cbcc ./src --targets "last 2 versions" --output json --output-path report.json

# HTML形式でレポートを出力
cbcc ./src --targets "last 2 versions" --output html --output-path report.html

# 設定ファイルを指定
cbcc ./src --config ./custom-config.json
```

## 設定ファイル

プロジェクトルートに `cbcc.config.json` または `.cbcc.config.json` を配置することで、CLIオプションを永続化できます。

### 設定ファイルの形式

```json
{
  "targets": ["last 2 versions", "not dead", "Safari >= 15"],
  "exclude": ["**/__tests__/**", "**/dist/**"],
  "ignore": {
    "src/legacy.js": ["navigator.clipboard"]
  }
}
```

### 設定項目

- `targets` (string[]): ターゲットブラウザのBrowserslistクエリ配列
- `exclude` (string[]): 解析から除外するファイルパターン（Glob形式）
- `ignore` (Record<string, string[]>): 特定ファイルで無視する技術要素のマッピング

### 設定ファイルの優先順位

1. コマンドライン引数で指定された値（最優先）
2. 設定ファイルの値
3. デフォルト値

### 設定ファイルの指定

```bash
# デフォルトの設定ファイルを使用（cbcc.config.json または .cbcc.config.json）
cbcc ./src

# カスタム設定ファイルを指定
cbcc ./src --config ./custom-config.json
```

## 出力形式

### コンソール出力（console）

デフォルトの出力形式です。検出された互換性問題をコンソールに表示します。

```bash
cbcc ./src --targets "firefox 115" --output console
```

出力例：

```
=== Cross-Browser Compatibility Report ===

Found 3 compatibility issue(s) across 2 file(s)

📄 src/components/Button.tsx
============================================================

  [ERROR] aspect-ratio (CSS Property)
  Line 15, Column 10
  CSS property 'aspect-ratio' is not supported in Firefox 115
  Incompatible browsers: firefox 115
  MDN: https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio
```

### JSON出力（json）

検出された問題をJSON形式でファイルに出力します。CI/CDでの自動処理に適しています。

```bash
cbcc ./src --targets "firefox 115" --output json --output-path report.json
```

出力ファイルの構造：

```json
{
  "generatedAt": "2025-01-11T12:34:56.789Z",
  "summary": {
    "totalIssues": 3,
    "filesAffected": 2,
    "errors": 2,
    "warnings": 1
  },
  "issues": [
    {
      "file": "src/components/Button.tsx",
      "line": 15,
      "column": 10,
      "category": "css",
      "type": "property",
      "name": "aspect-ratio",
      "severity": "error",
      "message": "CSS property 'aspect-ratio' is not supported in Firefox 115",
      "incompatibleBrowsers": [
        {
          "browser": "firefox",
          "version": "115"
        }
      ],
      "mdnUrl": "https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio"
    }
  ]
}
```

### HTML出力（html）

検出された問題を視覚的に見やすいHTML形式でファイルに出力します。

```bash
cbcc ./src --targets "firefox 115" --output html --output-path report.html
```

HTMLレポートには以下の情報が含まれます：

- サマリー統計（総問題数、エラー数、警告数、影響を受けたファイル数）
- ファイルごとの問題一覧
- 各問題の詳細（行番号、列番号、非互換ブラウザ、MDNへのリンク）

## CI/CDでの利用

CBCC Toolは、CI/CDパイプラインに組み込むことで、自動的に互換性チェックを実行できます。

### GitHub Actions の例

#### パターン1: Gitリポジトリからインストール

```yaml
name: Cross-Browser Compatibility Check

on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install CBCC Tool
        run: npm install -g git+https://github.com/your-username/cbcc-tool.git
      
      - name: Run compatibility check
        run: cbcc ./src --targets "last 2 versions" --output json --output-path report.json
      
      - name: Upload report
        uses: actions/upload-artifact@v3
        with:
          name: compatibility-report
          path: report.json
```

#### パターン2: プロジェクト内でビルドして実行

同じリポジトリ内にCBCC Toolがある場合：

```yaml
name: Cross-Browser Compatibility Check

on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm install
      
      - name: Build CBCC Tool
        run: npm run build
      
      - name: Run compatibility check
        run: node dist/main.js ./src --targets "last 2 versions" --output json --output-path report.json
      
      - name: Upload report
        uses: actions/upload-artifact@v3
        with:
          name: compatibility-report
          path: report.json
```

#### パターン3: npmレジストリからインストール（公開後）

パッケージがnpmレジストリに公開されている場合：

```yaml
name: Cross-Browser Compatibility Check

on: [push, pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install CBCC Tool
        run: npm install -g cbcc-tool
      
      - name: Run compatibility check
        run: cbcc ./src --targets "last 2 versions" --output json --output-path report.json
      
      - name: Upload report
        uses: actions/upload-artifact@v3
        with:
          name: compatibility-report
          path: report.json
```

### 終了コード

CBCC Toolは、検出された問題の有無に応じて以下の終了コードを返します：

- `0`: 互換性問題が検出されなかった
- `1`: 互換性問題が1つ以上検出された

CI/CDパイプラインでは、この終了コードを利用してビルドを失敗させることができます。

### 例：問題検出時にビルドを失敗させる

```bash
#!/bin/bash
cbcc ./src --targets "last 2 versions" --output json --output-path report.json
EXIT_CODE=$?

if [ $EXIT_CODE -ne 0 ]; then
  echo "Compatibility issues detected. Build failed."
  exit 1
fi
```

## トラブルシューティング

### よくある問題

#### 1. 「Directory is required」エラーが表示される

**原因**: 解析対象のディレクトリが指定されていない

**解決方法**: 
- コマンドライン引数でディレクトリを指定する: `cbcc ./src`
- または、対話形式で実行する: `cbcc`

#### 2. ターゲットブラウザが解決されない

**原因**: Browserslistクエリの形式が正しくない、または `browserslist` パッケージがインストールされていない

**解決方法**:
- Browserslistクエリの形式を確認する（例: `"last 2 versions"`, `"firefox 115"`, `"> 115"`）
- プロジェクトに `browserslist` パッケージがインストールされているか確認する

#### 3. 設定ファイルが読み込まれない

**原因**: 設定ファイルのパスが間違っている、またはJSON形式が正しくない

**解決方法**:
- 設定ファイルのパスを確認する（デフォルト: `cbcc.config.json` または `.cbcc.config.json`）
- JSON形式が正しいか確認する（カンマの位置、引用符の使用など）
- `--config` オプションで明示的にパスを指定する

#### 4. 出力ファイルが生成されない

**原因**: 出力先ディレクトリが存在しない、または書き込み権限がない

**解決方法**:
- 出力先ディレクトリが存在するか確認する
- 書き込み権限があるか確認する
- `--output-path` オプションで絶対パスを指定する

### デバッグモード

詳細なエラー情報を確認するには、Node.jsの環境変数を設定します：

```bash
NODE_OPTIONS="--trace-warnings" cbcc ./src --targets "last 2 versions"
```

## 関連ドキュメント

- [プロジェクト概要](../README.md)
- [実装要件定義](./01_issues/open/2025_11/202501111_01_cbcc-project-requirements.md)
- [実装計画](./03_plans/cbcc-tool/20251111_01_implementation-plan.md)

