/**
 * Issue to Report Synchronization - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./issueReport.sync.ts
 *   - ../concepts/issue/state.ts
 *   - ../concepts/cli/state.ts
 *   - ../concepts/parser/state.ts
 *
 * Related Documentation:
 *   - Spec: ./issueReport.spec.md
 */

import { describe, it, expect, beforeEach } from '@jest/globals';
import { onIssuesDetected } from './issueReport.sync.js';
import { initialIssueState } from '../concepts/issue/state.js';
import { initialCLIState } from '../concepts/cli/state.js';
import type { Issue } from '../concepts/issue/state.js';
import type { ExtractedElement } from '../concepts/parser/state.js';
import { readFileSync, unlinkSync, existsSync } from 'fs';
import { resolve } from 'path';

describe('Issue to Report Synchronization', () => {
  beforeEach(() => {
    // Clean up any test files
    const testFiles = ['./test-report.json', './test-report.html', './report.json'];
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

  describe('onIssuesDetected', () => {
    it('TC-001: should generate and output console report', () => {
      const issueState = {
        ...initialIssueState,
        issues: [mockIssue],
      };
      const cliState = {
        ...initialCLIState,
        options: {
          ...initialCLIState.options,
          output: 'console',
        },
      };

      const originalLog = console.log;
      let logOutput = '';
      console.log = (message: string) => {
        logOutput = message;
      };

      onIssuesDetected(issueState, cliState);

      expect(logOutput).toContain('Cross-Browser Compatibility Report');
      expect(logOutput).toContain('aspect-ratio');
      expect(logOutput).toContain('./src/styles.css');

      console.log = originalLog;
    });

    it('TC-002: should generate and output JSON report', () => {
      const issueState = {
        ...initialIssueState,
        issues: [mockIssue],
      };
      const cliState = {
        ...initialCLIState,
        options: {
          ...initialCLIState.options,
          output: 'json',
          outputPath: './test-report.json',
        },
      };

      const resolvedPath = resolve('./test-report.json');
      onIssuesDetected(issueState, cliState);

      expect(existsSync(resolvedPath)).toBe(true);
      const content = readFileSync(resolvedPath, 'utf-8');
      const parsed = JSON.parse(content);
      expect(parsed.summary.totalIssues).toBe(1);
      expect(parsed.issues[0].name).toBe('aspect-ratio');

      unlinkSync(resolvedPath);
    });

    it('TC-003: should generate and output HTML report', () => {
      const issueState = {
        ...initialIssueState,
        issues: [mockIssue],
      };
      const cliState = {
        ...initialCLIState,
        options: {
          ...initialCLIState.options,
          output: 'html',
          outputPath: './test-report.html',
        },
      };

      const resolvedPath = resolve('./test-report.html');
      onIssuesDetected(issueState, cliState);

      expect(existsSync(resolvedPath)).toBe(true);
      const content = readFileSync(resolvedPath, 'utf-8');
      expect(content).toContain('<!DOCTYPE html>');
      expect(content).toContain('aspect-ratio');
      expect(content).toContain('./src/styles.css');

      unlinkSync(resolvedPath);
    });

    it('TC-004: should output message when no issues found', () => {
      const issueState = initialIssueState;
      const cliState = {
        ...initialCLIState,
        options: {
          ...initialCLIState.options,
          output: 'console',
        },
      };

      const originalLog = console.log;
      let logOutput = '';
      console.log = (message: string) => {
        logOutput = message;
      };

      onIssuesDetected(issueState, cliState);

      expect(logOutput).toBe('No compatibility issues found.');

      console.log = originalLog;
    });

    it('TC-005: should use specified output path', () => {
      const issueState = {
        ...initialIssueState,
        issues: [mockIssue],
      };
      const cliState = {
        ...initialCLIState,
        options: {
          ...initialCLIState.options,
          output: 'json',
          outputPath: './report.json',
        },
      };

      const resolvedPath = resolve('./report.json');
      onIssuesDetected(issueState, cliState);

      expect(existsSync(resolvedPath)).toBe(true);
      const content = readFileSync(resolvedPath, 'utf-8');
      const parsed = JSON.parse(content);
      expect(parsed.summary.totalIssues).toBe(1);

      unlinkSync(resolvedPath);
    });
  });
});

