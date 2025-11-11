/**
 * Parser Concept - Actions
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./state.ts
 *
 * Related Documentation:
 *   - Spec: ./parser.spec.md
 */

import type { ParserState, ExtractedElement } from './state.js';
import { parse } from 'parse5';
import postcss from 'postcss';
import { parse as babelParse } from '@babel/parser';
import traverseDefault from '@babel/traverse';
import type { NodePath } from '@babel/traverse';
import type * as t from '@babel/types';
import { readFileSync, readdirSync, statSync } from 'fs';
import { join, extname } from 'path';

const traverse = traverseDefault.default || traverseDefault;

export const getFiles = (directory: string, extensions: string[]): string[] => {
  const files: string[] = [];

  const scanDir = (dir: string): void => {
    try {
      const entries = readdirSync(dir);
      for (const entry of entries) {
        const fullPath = join(dir, entry);
        try {
          const stat = statSync(fullPath);
          if (stat.isDirectory()) {
            scanDir(fullPath);
          } else if (stat.isFile()) {
            const ext = extname(entry);
            if (extensions.includes(ext)) {
              files.push(fullPath);
            }
          }
        } catch {
          // Skip files that can't be accessed
        }
      }
    } catch {
      // Skip directories that can't be accessed
    }
  };

  scanDir(directory);
  return files;
};

export const parseHTML = (
  _state: ParserState,
  filePath: string
): ExtractedElement[] => {
  try {
    const content = readFileSync(filePath, 'utf-8');
    const document = parse(content);
    const elements: ExtractedElement[] = [];

    const traverseNode = (node: unknown, line: number = 1, column: number = 1): void => {
      if (typeof node !== 'object' || node === null) {
        return;
      }

      const nodeObj = node as Record<string, unknown>;
      const tagName = nodeObj['tagName'] as string | undefined;
      const attrs = (nodeObj['attrs'] as Array<{ name: string; value: string }> | undefined) || [];
      const childNodes = (nodeObj['childNodes'] as unknown[] | undefined) || [];

      if (tagName) {
        elements.push({
          category: 'html',
          type: 'element',
          name: tagName,
          filePath,
          line,
          column,
        });

        // Extract attributes
        for (const attr of attrs) {
          elements.push({
            category: 'html',
            type: 'attribute',
            name: attr.name,
            filePath,
            line,
            column,
          });
        }
      }

      // Traverse child nodes
      for (const child of childNodes) {
        traverseNode(child, line, column);
      }
    };

    traverseNode(document);
    return elements;
  } catch (error) {
    console.warn(`Failed to parse HTML file: ${filePath}`, error);
    return [];
  }
};

export const parseCSS = (
  _state: ParserState,
  filePath: string
): ExtractedElement[] => {
  try {
    const content = readFileSync(filePath, 'utf-8');
    const root = postcss.parse(content);
    const elements: ExtractedElement[] = [];

    root.walk((node) => {
      const source = node.source;
      const line = source?.start?.line || 1;
      const column = source?.start?.column || 1;

      if (node.type === 'decl') {
        // Extract property
        elements.push({
          category: 'css',
          type: 'property',
          name: node.prop,
          filePath,
          line,
          column,
        });

        // Extract functions in value
        const value = node.value;
        const functionRegex = /(\w+)\(/g;
        let match;
        while ((match = functionRegex.exec(value)) !== null) {
          elements.push({
            category: 'css',
            type: 'function',
            name: match[1] || '',
            filePath,
            line,
            column: column + (match.index || 0),
          });
        }
      } else if (node.type === 'atrule') {
        elements.push({
          category: 'css',
          type: 'atrule',
          name: node.name,
          filePath,
          line,
          column,
        });
      }
    });

    return elements;
  } catch (error) {
    console.warn(`Failed to parse CSS file: ${filePath}`, error);
    return [];
  }
};

export const parseJS = (
  _state: ParserState,
  filePath: string
): ExtractedElement[] => {
  try {
    const content = readFileSync(filePath, 'utf-8');
    const ast = babelParse(content, {
      sourceType: 'module',
      plugins: ['typescript', 'jsx'],
    });
    const elements: ExtractedElement[] = [];

    traverse(ast, {
      MemberExpression(path: NodePath<t.MemberExpression>) {
        const node = path.node;
        const object = node.object;
        const property = node.property;

        if (
          object.type === 'Identifier' &&
          property.type === 'Identifier' &&
          node.loc
        ) {
          const apiName = `${object.name}.${property.name}`;
          elements.push({
            category: 'javascript',
            type: 'api',
            name: apiName,
            filePath,
            line: node.loc.start.line,
            column: node.loc.start.column,
          });
        }
      },
      CallExpression(path: NodePath<t.CallExpression>) {
        const node = path.node;
        const callee = node.callee;

        if (
          callee.type === 'MemberExpression' &&
          callee.object.type === 'Identifier' &&
          callee.property.type === 'Identifier' &&
          node.loc
        ) {
          const apiName = `${callee.object.name}.${callee.property.name}`;
          elements.push({
            category: 'javascript',
            type: 'api',
            name: apiName,
            filePath,
            line: node.loc.start.line,
            column: node.loc.start.column,
          });
        }
      },
    });

    return elements;
  } catch (error) {
    console.warn(`Failed to parse JavaScript file: ${filePath}`, error);
    return [];
  }
};

export const extractElements = (
  state: ParserState,
  directory: string
): ParserState => {
  const htmlFiles = getFiles(directory, ['.html', '.htm']);
  const cssFiles = getFiles(directory, ['.css']);
  const jsFiles = getFiles(directory, ['.js', '.jsx', '.ts', '.tsx']);

  const allFiles = [...htmlFiles, ...cssFiles, ...jsFiles];
  const extractedElements: ExtractedElement[] = [];

  for (const file of htmlFiles) {
    extractedElements.push(...parseHTML(state, file));
  }

  for (const file of cssFiles) {
    extractedElements.push(...parseCSS(state, file));
  }

  for (const file of jsFiles) {
    extractedElements.push(...parseJS(state, file));
  }

  return {
    ...state,
    files: allFiles,
    extractedElements,
  };
};

