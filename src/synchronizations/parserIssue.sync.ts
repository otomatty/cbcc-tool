/**
 * Parser to Issue Synchronization
 *
 * DEPENDENCY MAP:
 *
 * Concepts (Concept files that this synchronization imports):
 *   ├─ src/concepts/parser/index.ts
 *   ├─ src/concepts/compatibilityData/index.ts
 *   └─ src/concepts/issue/index.ts
 *
 * Related Documentation:
 *   ├─ Spec: ./parserIssue.spec.md
 *   ├─ Tests: ./parserIssue.sync.test.ts
 *   └─ Related Concepts:
 *       ├─ Parser: src/concepts/parser/parser.spec.md
 *       ├─ CompatibilityData: src/concepts/compatibilityData/compatibilityData.spec.md
 *       └─ Issue: src/concepts/issue/issue.spec.md
 */

import type * as ParserConcept from '../concepts/parser/index.js';
import * as CompatibilityDataConcept from '../concepts/compatibilityData/index.js';
import type * as IssueConcept from '../concepts/issue/index.js';
import * as IssueActions from '../concepts/issue/actions.js';

/**
 * when: Parser Conceptが技術要素を抽出したら
 * then: CompatibilityData Conceptと照合し、非互換な要素があればIssue Conceptに追加する
 */
export const onElementExtracted = (
  _parserState: ParserConcept.ParserState,
  compatibilityDataState: CompatibilityDataConcept.CompatibilityDataState,
  issueState: IssueConcept.IssueState,
  element: ParserConcept.ExtractedElement
): IssueConcept.IssueState => {
  // CompatibilityData Conceptで非互換かチェック
  const isProblematic = CompatibilityDataConcept.actions.isProblematic(
    compatibilityDataState,
    element.category,
    element.name
  );

  if (!isProblematic) {
    return issueState;
  }

  // 非互換リストから該当アイテムを取得
  const problematicItem = compatibilityDataState.problematicList.find(
    (item) => item.category === element.category && item.name === element.name
  );

  if (!problematicItem) {
    return issueState;
  }

  // Issueを作成
  const issue: IssueConcept.Issue = {
    element,
    incompatibleBrowsers: problematicItem.incompatibleBrowsers,
    severity: 'error',
    message: `${element.name} is not supported in ${problematicItem.incompatibleBrowsers.map((bv) => `${bv.browser} ${bv.version}`).join(', ')}`,
    ...(problematicItem.mdnUrl && { mdnUrl: problematicItem.mdnUrl }),
  };

  // Issue Conceptに追加
  return IssueActions.addIssue(issueState, issue);
};

/**
 * when: Parser Conceptが複数の技術要素を抽出したら
 * then: 各要素に対してonElementExtractedを実行する
 */
export const onElementsExtracted = (
  parserState: ParserConcept.ParserState,
  compatibilityDataState: CompatibilityDataConcept.CompatibilityDataState,
  issueState: IssueConcept.IssueState
): IssueConcept.IssueState => {
  let currentIssueState = issueState;

  for (const element of parserState.extractedElements) {
    currentIssueState = onElementExtracted(
      parserState,
      compatibilityDataState,
      currentIssueState,
      element
    );
  }

  return currentIssueState;
};

