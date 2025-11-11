# Report Concept Specification

## Related Files

- Implementation: `src/concepts/report/index.ts`
- State: `src/concepts/report/state.ts`
- Actions: `src/concepts/report/actions.ts`
- Tests: `src/concepts/report/report.test.ts`

## Related Documentation

- Issue: `docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`
- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Synchronizations:
  - issueReport: `src/synchronizations/issueReport.sync.ts`

## Requirements

### 責務

- レポートの生成と出力
- 複数の出力形式（console, JSON, HTML）のサポート

### 状態構造

```typescript
interface ReportOptions {
  format: 'console' | 'json' | 'html';
  outputPath?: string;
}

interface ReportState {
  content: string;
  format: 'console' | 'json' | 'html';
  generatedAt: Date | null;
}
```

### アクション

- `generateConsoleReport`: コンソール形式のレポートを生成
- `generateJSONReport`: JSON形式のレポートを生成
- `generateHTMLReport`: HTML形式のレポートを生成
- `outputReport`: レポートを出力（コンソールまたはファイル）

## Test Cases

### TC-001: generateConsoleReport - コンソール形式レポートの生成
- Given: IssueStateに複数の問題点が存在
- When: generateConsoleReportを実行
- Then: コンソール表示用の文字列が生成される

### TC-002: generateJSONReport - JSON形式レポートの生成
- Given: IssueStateに複数の問題点が存在
- When: generateJSONReportを実行
- Then: 有効なJSON文字列が生成される

### TC-003: generateHTMLReport - HTML形式レポートの生成
- Given: IssueStateに複数の問題点が存在
- When: generateHTMLReportを実行
- Then: 有効なHTML文字列が生成される

### TC-004: outputReport - コンソールへの出力
- Given: ReportStateにcontentが設定され、format='console'
- When: outputReportを実行
- Then: コンソールに出力される

### TC-005: outputReport - ファイルへの出力
- Given: ReportStateにcontentが設定され、format='json', outputPath='./report.json'
- When: outputReportを実行
- Then: ファイルに出力される

### TC-006: generateConsoleReport - 問題点がない場合
- Given: IssueStateに問題点が存在しない
- When: generateConsoleReportを実行
- Then: "No compatibility issues found." というメッセージが含まれる

