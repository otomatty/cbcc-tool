# Issue to Report Synchronization Specification

## Related Files

- Implementation: `src/synchronizations/issueReport.sync.ts`
- Tests: `src/synchronizations/issueReport.sync.test.ts`

## Related Documentation

- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Related Concepts:
  - Issue: `src/concepts/issue/issue.spec.md`
  - Report: `src/concepts/report/report.spec.md`
  - CLI: `src/concepts/cli/cli.spec.md`

## Requirements

### 責務

Issue Conceptの検出された問題点を基に、Report Conceptでレポートを生成し、指定された形式で出力する。

### 連携ルール

**when:** Issue Conceptに問題点が追加されたら  
**then:** Report ConceptのgenerateReportアクションを呼び出し、指定された形式で出力する

### 状態

このSynchronizationは状態を持たない純粋関数として実装される。

## Test Cases

### TC-001: コンソール形式レポートの生成と出力
- Given: IssueStateに複数の問題点が存在し、CLIStateのoutput='console'
- When: onIssuesDetectedを実行
- Then: Report ConceptのgenerateConsoleReportアクションが呼び出され、コンソールに出力される

### TC-002: JSON形式レポートの生成と出力
- Given: IssueStateに複数の問題点が存在し、CLIStateのoutput='json'
- When: onIssuesDetectedを実行
- Then: Report ConceptのgenerateJSONReportアクションが呼び出され、JSONファイルに出力される

### TC-003: HTML形式レポートの生成と出力
- Given: IssueStateに複数の問題点が存在し、CLIStateのoutput='html'
- When: onIssuesDetectedを実行
- Then: Report ConceptのgenerateHTMLReportアクションが呼び出され、HTMLファイルに出力される

### TC-004: 問題点がない場合の処理
- Given: IssueStateに問題点が存在しない
- When: onIssuesDetectedを実行
- Then: "No compatibility issues found." というメッセージが出力される

### TC-005: ファイル出力パスの指定
- Given: CLIStateにoutputPath='./report.json'が設定されている
- When: onIssuesDetectedを実行
- Then: 指定されたパスにファイルが出力される

