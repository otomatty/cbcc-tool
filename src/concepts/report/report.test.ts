/**
 * Report Concept - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./actions.ts
 *   - ./state.ts
 *   - ../issue/state.ts
 *   - ../parser/state.ts
 *
 * Related Documentation:
 *   - Spec: ./report.spec.md
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import * as actions from './actions.js';
import { initialReportState, type ReportState, type ReportOptions } from './state.js';
import { initialIssueState } from '../issue/state.js';
import type { Issue } from '../issue/state.js';
import type { ExtractedElement } from '../parser/state.js';
import { readFileSync, unlinkSync, existsSync } from 'fs';
import { resolve } from 'path';

describe('Report Concept', () => {
  beforeEach(() => {
    // Clean up any test files
    const testFiles = ['./test-report.json', './test-report.html'];
    for (const file of testFiles) {
      if (existsSync(file)) {
        try {
          unlinkSync(file);
        } catch {
          // Ignore errors
        }
      }
    }
  });

  const mockElement: ExtractedElement = {
    category: 'css',
    type: 'property',
    name: 'aspect-ratio',
    filePath: './src/styles.css',
    line: 10,
    column: 5,
  };

  const mockIssue: Issue = {
    element: mockElement,
    incompatibleBrowsers: [{ browser: 'firefox', version: '115' }],
    severity: 'error',
    message: 'aspect-ratio is not supported in firefox 115',
    mdnUrl: 'https://developer.mozilla.org/en-US/docs/Web/CSS/aspect-ratio',
  };

  describe('generateConsoleReport', () => {
    it('TC-001: should generate console report correctly', () => {
      const issueState = {
        ...initialIssueState,
        issues: [mockIssue],
      };

      const result = actions.generateConsoleReport(issueState);

      expect(result).toContain('Cross-Browser Compatibility Report');
      expect(result).toContain('aspect-ratio');
      expect(result).toContain('./src/styles.css');
      expect(result).toContain('firefox 115');
      expect(result).toContain('Line 10');
    });

    it('TC-006: should return "No compatibility issues found" when no issues', () => {
      const issueState = initialIssueState;

      const result = actions.generateConsoleReport(issueState);

      expect(result).toBe('No compatibility issues found.');
    });
  });

  describe('generateJSONReport', () => {
    it('TC-002: should generate valid JSON report', () => {
      const issueState = {
        ...initialIssueState,
        issues: [mockIssue],
      };

      const result = actions.generateJSONReport(issueState);
      const parsed = JSON.parse(result);

      expect(parsed.summary.totalIssues).toBe(1);
      expect(parsed.summary.errors).toBe(1);
      expect(parsed.summary.warnings).toBe(0);
      expect(parsed.issues.length).toBe(1);
      expect(parsed.issues[0].name).toBe('aspect-ratio');
      expect(parsed.issues[0].file).toBe('./src/styles.css');
      expect(parsed.generatedAt).toBeDefined();
    });

    it('should generate valid JSON when no issues', () => {
      const issueState = initialIssueState;

      const result = actions.generateJSONReport(issueState);
      const parsed = JSON.parse(result);

      expect(parsed.summary.totalIssues).toBe(0);
      expect(parsed.issues.length).toBe(0);
    });
  });

  describe('generateHTMLReport', () => {
    it('TC-003: should generate valid HTML report', () => {
      const issueState = {
        ...initialIssueState,
        issues: [mockIssue],
      };

      const result = actions.generateHTMLReport(issueState);

      expect(result).toContain('<!DOCTYPE html>');
      expect(result).toContain('aspect-ratio');
      expect(result).toContain('./src/styles.css');
      expect(result).toContain('firefox 115');
      expect(result).toContain('Line 10');
    });

    it('should generate success message when no issues', () => {
      const issueState = initialIssueState;

      const result = actions.generateHTMLReport(issueState);

      expect(result).toContain('<!DOCTYPE html>');
      expect(result).toContain('No compatibility issues found');
    });
  });

  describe('outputReport', () => {
    it('TC-004: should output to console when format is console', () => {
      const originalLog = console.log;
      let logOutput = '';
      console.log = (message: string) => {
        logOutput = message;
      };

      const state: ReportState = {
        ...initialReportState,
        content: 'Test report content',
        format: 'console',
      };
      const options: ReportOptions = {
        format: 'console',
      };

      actions.outputReport(state, options);

      expect(logOutput).toBe('Test report content');
      console.log = originalLog;
    });

    it('TC-005: should write to file when format is json', () => {
      const state: ReportState = {
        ...initialReportState,
        content: '{"test": "data"}',
        format: 'json',
      };
      const options: ReportOptions = {
        format: 'json',
        outputPath: './test-report.json',
      };

      const resolvedPath = resolve('./test-report.json');
      actions.outputReport(state, options);

      expect(existsSync(resolvedPath)).toBe(true);
      const content = readFileSync(resolvedPath, 'utf-8');
      expect(content).toBe('{"test": "data"}');
      
      // Clean up
      unlinkSync(resolvedPath);
    });

    it('should use default output path when not specified', () => {
      const state: ReportState = {
        ...initialReportState,
        content: '<html>test</html>',
        format: 'html',
      };
      const options: ReportOptions = {
        format: 'html',
      };

      // Capture console.log to get the output path
      const originalLog = console.log;
      let logOutput = '';
      console.log = (message: string) => {
        logOutput = message;
      };

      actions.outputReport(state, options);

      expect(logOutput).toContain('cbcc-report-');
      expect(logOutput).toContain('.html');
      
      // Extract filename from log output
      const match = logOutput.match(/cbcc-report-[^ ]+\.html/);
      if (match) {
        const filename = match[0];
        if (existsSync(filename)) {
          unlinkSync(filename);
        }
      }
      
      console.log = originalLog;
    });
  });
});

