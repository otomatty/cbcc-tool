# CLI to BrowserTarget Synchronization Specification

## Related Files

- Implementation: `src/synchronizations/cliBrowserTarget.sync.ts`
- Tests: `src/synchronizations/cliBrowserTarget.sync.test.ts`

## Related Documentation

- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Related Concepts:
  - CLI: `src/concepts/cli/cli.spec.md`
  - BrowserTarget: `src/concepts/browserTarget/browserTarget.spec.md`

## Requirements

### 責務

CLI Conceptからブラウザターゲット情報を取得し、BrowserTarget Conceptに反映する。

### 連携ルール

**when:** CLI引数または対話形式でブラウザターゲットが指定されたら  
**then:** BrowserTarget ConceptのresolveTargetsアクションを呼び出す

### 状態

このSynchronizationは状態を持たない純粋関数として実装される。

## Test Cases

### TC-001: CLIオプションからブラウザターゲットを解決
- Given: CLIStateにtargets=['last 2 versions']が設定されている
- When: onCLITargetsSpecifiedを実行
- Then: BrowserTarget ConceptのresolveTargetsアクションが呼び出され、ブラウザリストが解決される

### TC-002: 対話形式でのブラウザターゲット指定
- Given: CLIStateにinteractive=true、対話形式でtargetsが入力された
- When: onCLITargetsSpecifiedを実行
- Then: BrowserTarget ConceptのresolveTargetsアクションが呼び出される

### TC-003: 設定ファイルからのブラウザターゲット読み込み
- Given: CLIStateにconfig.targetsが設定されている
- When: onCLITargetsSpecifiedを実行
- Then: 設定ファイルのtargetsがBrowserTarget Conceptに反映される

