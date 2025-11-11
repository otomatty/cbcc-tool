/**
 * CBCC Tool - Main Entry Point
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - src/concepts/cli/index.ts
 *   - src/concepts/browserTarget/index.ts
 *   - src/concepts/compatibilityData/index.ts
 *   - src/concepts/parser/index.ts
 *   - src/concepts/issue/index.ts
 *   - src/concepts/report/index.ts
 *   - src/synchronizations/cliBrowserTarget.sync.ts
 *   - src/synchronizations/browserTargetCompatibility.sync.ts
 *   - src/synchronizations/parserIssue.sync.ts
 *   - src/synchronizations/issueReport.sync.ts
 *
 * Related Documentation:
 *   - Plan: docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md
 */

import * as CLIActions from './concepts/cli/actions.js';
import { initialCLIState } from './concepts/cli/state.js';
import { initialBrowserTargetState } from './concepts/browserTarget/state.js';
import { initialCompatibilityDataState } from './concepts/compatibilityData/state.js';
import { initialParserState } from './concepts/parser/state.js';
import { initialIssueState } from './concepts/issue/state.js';
import * as ParserActions from './concepts/parser/actions.js';
import { onCLITargetsSpecified } from './synchronizations/cliBrowserTarget.sync.js';
import { onBrowserTargetsResolved } from './synchronizations/browserTargetCompatibility.sync.js';
import { onElementsExtracted } from './synchronizations/parserIssue.sync.js';
import { onIssuesDetected } from './synchronizations/issueReport.sync.js';
import { resolve } from 'path';

async function main(): Promise<void> {
  try {
    // 1. CLI引数解析
    const args = process.argv.slice(2);
    const { options, interactive } = CLIActions.parseArgs(args);

    let cliState = {
      ...initialCLIState,
      options,
      interactive,
    };

    // 2. 対話形式モードの場合
    if (interactive) {
      const userOptions = await CLIActions.promptUser();
      cliState = {
        ...cliState,
        options: userOptions,
      };
    }

    // 3. 設定ファイル読み込みとマージ
    const config = CLIActions.loadConfig(cliState.options.configPath);
    const mergedOptions = CLIActions.mergeConfig(cliState, cliState.options, config);
    cliState = {
      ...cliState,
      options: mergedOptions,
      config,
    };

    // ディレクトリが指定されていない場合はエラー
    if (!cliState.options.directory) {
      console.error('Error: Directory is required. Please specify a directory to analyze.');
      process.exit(1);
    }

    const directory = resolve(cliState.options.directory);

    console.log(`Analyzing directory: ${directory}`);
    console.log(`Target browsers: ${cliState.options.targets.join(', ') || 'default'}`);
    console.log(`Output format: ${cliState.options.output}`);

    // 4. BrowserTarget解決
    let browserTargetState = initialBrowserTargetState;
    if (cliState.options.targets.length > 0) {
      browserTargetState = onCLITargetsSpecified(cliState, browserTargetState);
      console.log(`Resolved ${browserTargetState.resolved.length} browser version(s)`);
    } else {
      console.log('No browser targets specified. Using default browserslist query.');
      // デフォルトのブラウザターゲットを使用
      browserTargetState = onCLITargetsSpecified(
        {
          ...cliState,
          options: {
            ...cliState.options,
            targets: ['defaults'],
          },
        },
        browserTargetState
      );
    }

    // 5. CompatibilityData読み込みと非互換リスト構築
    let compatibilityDataState = initialCompatibilityDataState;
    compatibilityDataState = onBrowserTargetsResolved(browserTargetState, compatibilityDataState);
    console.log(`Found ${compatibilityDataState.problematicList.length} potentially incompatible feature(s)`);

    // 6. Parserでファイル解析
    let parserState = initialParserState;
    parserState = ParserActions.extractElements(parserState, directory);
    console.log(`Scanned ${parserState.files.length} file(s)`);
    console.log(`Extracted ${parserState.extractedElements.length} element(s)`);

    // 7. Issue検出
    let issueState = initialIssueState;
    issueState = onElementsExtracted(parserState, compatibilityDataState, issueState);
    console.log(`Found ${issueState.issues.length} compatibility issue(s)`);

    // 8. Report生成と出力
    onIssuesDetected(issueState, cliState);

    // 終了コード: 問題点がある場合は1、ない場合は0
    process.exit(issueState.issues.length > 0 ? 1 : 0);
  } catch (error) {
    console.error('Error:', error instanceof Error ? error.message : String(error));
    if (error instanceof Error && error.stack) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

// メイン処理を実行
void main().catch((error) => {
  console.error('Unhandled error:', error);
  process.exit(1);
});
