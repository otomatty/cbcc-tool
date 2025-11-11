# CLI Concept Specification

## Related Files

- Implementation: `src/concepts/cli/index.ts`
- State: `src/concepts/cli/state.ts`
- Actions: `src/concepts/cli/actions.ts`
- Tests: `src/concepts/cli/cli.test.ts`

## Related Documentation

- Issue: `docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`
- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Synchronizations:
  - cliBrowserTarget: `src/synchronizations/cliBrowserTarget.sync.ts`

## Requirements

### 責務

- CLI引数とオプションの解析
- 対話形式UIの管理
- 設定ファイルの読み込み

### 状態構造

```typescript
interface CLIOptions {
  directory: string;
  targets: string[];
  output: 'console' | 'json' | 'html';
  configPath?: string;
}

interface CLIConfig {
  targets?: string[];
  exclude?: string[];
  ignore?: Record<string, string[]>;
}

interface CLIState {
  options: CLIOptions;
  config: CLIConfig | null;
  interactive: boolean;
}
```

### アクション

- `parseArgs`: コマンドライン引数を解析してCLIOptionsを返す
- `promptUser`: 対話形式でユーザーに入力を促し、CLIOptionsを返す
- `loadConfig`: 設定ファイルを読み込んでCLIConfigを返す
- `mergeConfig`: CLIオプションと設定ファイルをマージする

## Test Cases

### TC-001: parseArgs - 基本的な引数解析
- Given: コマンドライン引数 `['./src', '--targets', 'last 2 versions', '--output', 'json']`
- When: parseArgsを実行
- Then: CLIOptionsが正しく解析され、directory='./src', targets=['last 2 versions'], output='json'が設定される

### TC-002: parseArgs - 必須引数なしの場合
- Given: コマンドライン引数が空
- When: parseArgsを実行
- Then: interactive=trueが設定される

### TC-003: promptUser - 対話形式での入力
- Given: 対話形式でユーザーが入力
- When: promptUserを実行
- Then: ユーザーの入力に基づいてCLIOptionsが返される

### TC-004: loadConfig - 設定ファイルの読み込み
- Given: 有効なcbcc.config.jsonファイルが存在
- When: loadConfigを実行
- Then: CLIConfigが正しく読み込まれる

### TC-005: loadConfig - 設定ファイルが存在しない場合
- Given: 設定ファイルが存在しない
- When: loadConfigを実行
- Then: nullが返される

### TC-006: mergeConfig - CLIオプションと設定ファイルのマージ
- Given: CLIオプションと設定ファイルの両方が存在
- When: mergeConfigを実行
- Then: CLIオプションが優先され、設定ファイルの値がフォールバックとして使用される

