# Parser Concept Specification

## Related Files

- Implementation: `src/concepts/parser/index.ts`
- State: `src/concepts/parser/state.ts`
- Actions: `src/concepts/parser/actions.ts`
- Tests: `src/concepts/parser/parser.test.ts`

## Related Documentation

- Issue: `docs/01_issues/open/2025_01/20251111_01_cbcc-project-requirements.md`
- Plan: `docs/03_plans/cbcc-tool/20251111_01_implementation-plan.md`
- Synchronizations:
  - parserIssue: `src/synchronizations/parserIssue.sync.ts`

## Requirements

### 責務

- ソースコードファイルの解析
- ASTへの変換とトラバース
- 技術要素の抽出

### 状態構造

```typescript
interface ExtractedElement {
  category: 'html' | 'css' | 'javascript';
  type: 'element' | 'attribute' | 'property' | 'function' | 'selector' | 'atrule' | 'api';
  name: string;
  filePath: string;
  line: number;
  column: number;
}

interface ParserState {
  files: string[];
  extractedElements: ExtractedElement[];
}
```

### アクション

- `parseHTML`: HTMLファイルを解析して技術要素を抽出
- `parseCSS`: CSSファイルを解析して技術要素を抽出
- `parseJS`: JavaScript/TypeScriptファイルを解析して技術要素を抽出
- `extractElements`: ASTから技術要素を抽出
- `getFiles`: 解析対象ファイルのリストを取得

## Test Cases

### TC-001: parseHTML - HTML要素の抽出
- Given: HTMLファイルに `<dialog>` 要素が含まれている
- When: parseHTMLを実行
- Then: ExtractedElementが抽出され、category='html', type='element', name='dialog'が設定される

### TC-002: parseHTML - HTML属性の抽出
- Given: HTMLファイルに `loading="lazy"` 属性が含まれている
- When: parseHTMLを実行
- Then: ExtractedElementが抽出され、category='html', type='attribute', name='loading'が設定される

### TC-003: parseCSS - CSSプロパティの抽出
- Given: CSSファイルに `aspect-ratio: 16/9;` が含まれている
- When: parseCSSを実行
- Then: ExtractedElementが抽出され、category='css', type='property', name='aspect-ratio'が設定される

### TC-004: parseCSS - CSS関数の抽出
- Given: CSSファイルに `width: clamp(100px, 50%, 200px);` が含まれている
- When: parseCSSを実行
- Then: ExtractedElementが抽出され、category='css', type='function', name='clamp'が設定される

### TC-005: parseJS - JavaScript APIの抽出
- Given: JavaScriptファイルに `navigator.clipboard.writeText()` が含まれている
- When: parseJSを実行
- Then: ExtractedElementが抽出され、category='javascript', type='api', name='navigator.clipboard'が設定される

### TC-006: parseJS - ECMAScriptメソッドの抽出
- Given: JavaScriptファイルに `Promise.allSettled()` が含まれている
- When: parseJSを実行
- Then: ExtractedElementが抽出され、category='javascript', type='api', name='Promise.allSettled'が設定される

### TC-007: getFiles - 解析対象ファイルの取得
- Given: ディレクトリパスとファイル拡張子のリスト
- When: getFilesを実行
- Then: 該当するファイルのリストが返される

