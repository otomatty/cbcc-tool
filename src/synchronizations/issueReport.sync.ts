/**
 * Issue to Report Synchronization
 *
 * DEPENDENCY MAP:
 *
 * Concepts (Concept files that this synchronization imports):
 *   ├─ src/concepts/issue/index.ts
 *   ├─ src/concepts/report/index.ts
 *   └─ src/concepts/cli/index.ts
 *
 * Related Documentation:
 *   ├─ Spec: ./issueReport.spec.md
 *   ├─ Tests: ./issueReport.sync.test.ts
 *   └─ Related Concepts:
 *       ├─ Issue: src/concepts/issue/issue.spec.md
 *       ├─ Report: src/concepts/report/report.spec.md
 *       └─ CLI: src/concepts/cli/cli.spec.md
 */

import type * as IssueConcept from '../concepts/issue/index.js';
import type * as CLIConcept from '../concepts/cli/index.js';
import * as ReportActions from '../concepts/report/actions.js';
import type { ReportState } from '../concepts/report/state.js';

/**
 * when: Issue Conceptに問題点が追加されたら
 * then: Report Conceptでレポートを生成し、指定された形式で出力する
 */
export const onIssuesDetected = (
  issueState: IssueConcept.IssueState,
  cliState: CLIConcept.CLIState
): void => {
  // 問題点がない場合
  if (issueState.issues.length === 0) {
    console.log('No compatibility issues found.');
    return;
  }

  // CLIStateのoutputに応じてレポートを生成
  let reportContent: string;
  let reportFormat: 'console' | 'json' | 'html';

  switch (cliState.options.output) {
    case 'json':
      reportContent = ReportActions.generateJSONReport(issueState);
      reportFormat = 'json';
      break;
    case 'html':
      reportContent = ReportActions.generateHTMLReport(issueState);
      reportFormat = 'html';
      break;
    case 'console':
    default:
      reportContent = ReportActions.generateConsoleReport(issueState);
      reportFormat = 'console';
      break;
  }

  // ReportStateを作成
  const reportState: ReportState = {
    content: reportContent,
    format: reportFormat,
    generatedAt: new Date(),
  };

  // ReportOptionsを作成
  const reportOptions = {
    format: reportFormat,
    ...(cliState.options.outputPath && { outputPath: cliState.options.outputPath }),
  };

  // レポートを出力
  ReportActions.outputReport(reportState, reportOptions);
};

