# Parser to Issue Synchronization Specification

## Related Files

- Implementation: `src/synchronizations/parserIssue.sync.ts`
- Tests: `src/synchronizations/parserIssue.sync.test.ts`

## Related Documentation

- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Related Concepts:
  - Parser: `src/concepts/parser/parser.spec.md`
  - CompatibilityData: `src/concepts/compatibilityData/compatibilityData.spec.md`
  - Issue: `src/concepts/issue/issue.spec.md`

## Requirements

### 責務

Parser Conceptで抽出された技術要素を、CompatibilityData Conceptの非互換リストと照合し、問題点をIssue Conceptに追加する。

### 連携ルール

**when:** Parser Conceptで技術要素が抽出されたら  
**where:** 抽出された技術要素がCompatibilityData Conceptの非互換リストに含まれている場合  
**then:** Issue ConceptのaddIssueアクションを呼び出す

### 状態

このSynchronizationは状態を持たない純粋関数として実装される。

## Test Cases

### TC-001: 非互換技術要素の検出とIssue追加
- Given: ParserStateに'aspect-ratio'が抽出され、CompatibilityDataStateの非互換リストに含まれている
- When: onElementExtractedを実行
- Then: Issue ConceptのaddIssueアクションが呼び出され、問題点が追加される

### TC-002: 互換性のある技術要素の無視
- Given: ParserStateに'display'が抽出され、CompatibilityDataStateの非互換リストに含まれていない
- When: onElementExtractedを実行
- Then: Issue ConceptのaddIssueアクションは呼び出されない

### TC-003: 複数の技術要素の一括処理
- Given: ParserStateに複数の技術要素が抽出されている
- When: onElementsExtractedを実行
- Then: 非互換リストに含まれる技術要素のみがIssueとして追加される

### TC-004: 位置情報の保持
- Given: ExtractedElementにfilePath, line, columnが設定されている
- When: onElementExtractedを実行
- Then: Issueに位置情報が正しく設定される

