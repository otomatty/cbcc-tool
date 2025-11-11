/**
 * Parser Concept - State
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - None
 *
 * Related Documentation:
 *   - Spec: ./parser.spec.md
 */

export type ElementCategory = 'html' | 'css' | 'javascript';
export type ElementType =
  | 'element'
  | 'attribute'
  | 'property'
  | 'function'
  | 'selector'
  | 'atrule'
  | 'api';

export interface ExtractedElement {
  category: ElementCategory;
  type: ElementType;
  name: string;
  filePath: string;
  line: number;
  column: number;
}

export interface ParserState {
  files: string[];
  extractedElements: ExtractedElement[];
}

export const initialParserState: ParserState = {
  files: [],
  extractedElements: [],
};

