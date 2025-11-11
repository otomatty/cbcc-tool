/**
 * Parser Concept - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./actions.ts
 *   - ./state.ts
 *
 * Related Documentation:
 *   - Spec: ./parser.spec.md
 */

import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import * as actions from './actions.js';
import { initialParserState } from './state.js';
import { writeFileSync, unlinkSync, existsSync, mkdirSync, rmdirSync } from 'fs';
import { join } from 'path';
import { tmpdir } from 'os';

describe('Parser Concept', () => {
  let testDir: string;
  const testFiles: string[] = [];

  beforeEach(() => {
    // Create temporary directory for test files
    testDir = join(tmpdir(), `cbcc-test-${Date.now()}-${Math.random().toString(36).substring(7)}`);
    mkdirSync(testDir, { recursive: true });
  });

  afterEach(() => {
    // Clean up test files
    for (const file of testFiles) {
      if (existsSync(file)) {
        try {
          unlinkSync(file);
        } catch {
          // Ignore errors
        }
      }
    }
    testFiles.length = 0;

    // Clean up test directory
    if (existsSync(testDir)) {
      try {
        rmdirSync(testDir);
      } catch {
        // Ignore errors
      }
    }
  });

  const createTestFile = (filename: string, content: string): string => {
    const filePath = join(testDir, filename);
    writeFileSync(filePath, content, 'utf-8');
    testFiles.push(filePath);
    return filePath;
  };

  describe('parseHTML', () => {
    it('TC-001: should extract HTML elements', () => {
      const htmlContent = '<!DOCTYPE html><html><head></head><body><dialog>Test</dialog></body></html>';
      const filePath = createTestFile('test.html', htmlContent);
      const state = initialParserState;

      const result = actions.parseHTML(state, filePath);

      const dialogElement = result.find(
        (el) => el.category === 'html' && el.type === 'element' && el.name === 'dialog'
      );
      expect(dialogElement).toBeDefined();
      expect(dialogElement?.category).toBe('html');
      expect(dialogElement?.type).toBe('element');
      expect(dialogElement?.name).toBe('dialog');
      expect(dialogElement?.filePath).toBe(filePath);
    });

    it('TC-002: should extract HTML attributes', () => {
      const htmlContent = '<!DOCTYPE html><html><head></head><body><img src="test.jpg" loading="lazy" alt="Test" /></body></html>';
      const filePath = createTestFile('test.html', htmlContent);
      const state = initialParserState;

      const result = actions.parseHTML(state, filePath);

      const loadingAttribute = result.find(
        (el) => el.category === 'html' && el.type === 'attribute' && el.name === 'loading'
      );
      expect(loadingAttribute).toBeDefined();
      expect(loadingAttribute?.category).toBe('html');
      expect(loadingAttribute?.type).toBe('attribute');
      expect(loadingAttribute?.name).toBe('loading');
      expect(loadingAttribute?.filePath).toBe(filePath);
    });
  });

  describe('parseCSS', () => {
    it('TC-003: should extract CSS properties', () => {
      const cssContent = '.container { aspect-ratio: 16/9; }';
      const filePath = createTestFile('test.css', cssContent);
      const state = initialParserState;

      const result = actions.parseCSS(state, filePath);

      const aspectRatioProperty = result.find(
        (el) => el.category === 'css' && el.type === 'property' && el.name === 'aspect-ratio'
      );
      expect(aspectRatioProperty).toBeDefined();
      expect(aspectRatioProperty?.category).toBe('css');
      expect(aspectRatioProperty?.type).toBe('property');
      expect(aspectRatioProperty?.name).toBe('aspect-ratio');
      expect(aspectRatioProperty?.filePath).toBe(filePath);
    });

    it('TC-004: should extract CSS functions', () => {
      const cssContent = '.box { width: clamp(100px, 50%, 200px); }';
      const filePath = createTestFile('test.css', cssContent);
      const state = initialParserState;

      const result = actions.parseCSS(state, filePath);

      const clampFunction = result.find(
        (el) => el.category === 'css' && el.type === 'function' && el.name === 'clamp'
      );
      expect(clampFunction).toBeDefined();
      expect(clampFunction?.category).toBe('css');
      expect(clampFunction?.type).toBe('function');
      expect(clampFunction?.name).toBe('clamp');
      expect(clampFunction?.filePath).toBe(filePath);
    });
  });

  describe('parseJS', () => {
    it('TC-005: should extract JavaScript API calls', () => {
      const jsContent = 'navigator.clipboard.writeText("test");';
      const filePath = createTestFile('test.js', jsContent);
      const state = initialParserState;

      const result = actions.parseJS(state, filePath);

      const clipboardAPI = result.find(
        (el) => el.category === 'javascript' && el.type === 'api' && el.name === 'navigator.clipboard'
      );
      expect(clipboardAPI).toBeDefined();
      expect(clipboardAPI?.category).toBe('javascript');
      expect(clipboardAPI?.type).toBe('api');
      expect(clipboardAPI?.name).toBe('navigator.clipboard');
      expect(clipboardAPI?.filePath).toBe(filePath);
    });

    it('TC-006: should extract ECMAScript methods', () => {
      const jsContent = 'Promise.allSettled([promise1, promise2]);';
      const filePath = createTestFile('test.js', jsContent);
      const state = initialParserState;

      const result = actions.parseJS(state, filePath);

      const allSettledMethod = result.find(
        (el) => el.category === 'javascript' && el.type === 'api' && el.name === 'Promise.allSettled'
      );
      expect(allSettledMethod).toBeDefined();
      expect(allSettledMethod?.category).toBe('javascript');
      expect(allSettledMethod?.type).toBe('api');
      expect(allSettledMethod?.name).toBe('Promise.allSettled');
      expect(allSettledMethod?.filePath).toBe(filePath);
    });
  });

  describe('getFiles', () => {
    it('TC-007: should get files with specified extensions', () => {
      // Create test files
      createTestFile('test1.html', '<html></html>');
      createTestFile('test2.css', '.test {}');
      createTestFile('test3.js', 'console.log("test");');
      createTestFile('test4.txt', 'plain text');

      const htmlFiles = actions.getFiles(testDir, ['.html', '.htm']);
      const cssFiles = actions.getFiles(testDir, ['.css']);
      const jsFiles = actions.getFiles(testDir, ['.js', '.jsx', '.ts', '.tsx']);

      expect(htmlFiles.length).toBeGreaterThanOrEqual(1);
      expect(htmlFiles.some((f) => f.includes('test1.html'))).toBe(true);
      
      expect(cssFiles.length).toBeGreaterThanOrEqual(1);
      expect(cssFiles.some((f) => f.includes('test2.css'))).toBe(true);
      
      expect(jsFiles.length).toBeGreaterThanOrEqual(1);
      expect(jsFiles.some((f) => f.includes('test3.js'))).toBe(true);
    });
  });
});

