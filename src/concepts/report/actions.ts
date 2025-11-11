/**
 * Report Concept - Actions
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./state.ts
 *   - ../issue/state.ts
 *
 * Related Documentation:
 *   - Spec: ./report.spec.md
 */

import type { ReportState, ReportOptions } from './state.js';
import type { IssueState } from '../issue/state.js';
import { writeFileSync } from 'fs';
import { resolve } from 'path';

export const generateConsoleReport = (issueState: IssueState): string => {
  if (issueState.issues.length === 0) {
    return 'No compatibility issues found.';
  }

  const groupedByFile: Record<string, typeof issueState.issues> = {};
  for (const issue of issueState.issues) {
    const filePath = issue.element.filePath;
    if (!groupedByFile[filePath]) {
      groupedByFile[filePath] = [];
    }
    groupedByFile[filePath].push(issue);
  }

  let report = `\n=== Cross-Browser Compatibility Report ===\n\n`;
  report += `Found ${issueState.issues.length} compatibility issue(s) across ${Object.keys(groupedByFile).length} file(s)\n\n`;

  for (const [filePath, issues] of Object.entries(groupedByFile)) {
    report += `\n📄 ${filePath}\n`;
    report += `${'='.repeat(60)}\n`;

    for (const issue of issues) {
      report += `\n  [${issue.severity.toUpperCase()}] ${issue.element.name} (${issue.element.type})\n`;
      report += `  Line ${issue.element.line}, Column ${issue.element.column}\n`;
      report += `  ${issue.message}\n`;
      if (issue.incompatibleBrowsers.length > 0) {
        report += `  Incompatible browsers: ${issue.incompatibleBrowsers.map((bv) => `${bv.browser} ${bv.version}`).join(', ')}\n`;
      }
      if (issue.mdnUrl) {
        report += `  MDN: ${issue.mdnUrl}\n`;
      }
    }
  }

  report += `\n${'='.repeat(60)}\n`;
  return report;
};

export const generateJSONReport = (issueState: IssueState): string => {
  const report = {
    generatedAt: new Date().toISOString(),
    summary: {
      totalIssues: issueState.issues.length,
      filesAffected: new Set(issueState.issues.map((issue) => issue.element.filePath)).size,
      errors: issueState.issues.filter((issue) => issue.severity === 'error').length,
      warnings: issueState.issues.filter((issue) => issue.severity === 'warning').length,
    },
    issues: issueState.issues.map((issue) => ({
      file: issue.element.filePath,
      line: issue.element.line,
      column: issue.element.column,
      category: issue.element.category,
      type: issue.element.type,
      name: issue.element.name,
      severity: issue.severity,
      message: issue.message,
      incompatibleBrowsers: issue.incompatibleBrowsers,
      mdnUrl: issue.mdnUrl,
    })),
  };

  return JSON.stringify(report, null, 2);
};

export const generateHTMLReport = (issueState: IssueState): string => {
  if (issueState.issues.length === 0) {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CBCC Report - No Issues Found</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; padding: 2rem; max-width: 1200px; margin: 0 auto; }
    .success { color: #22c55e; font-size: 1.5rem; text-align: center; padding: 3rem; }
  </style>
</head>
<body>
  <div class="success">✓ No compatibility issues found.</div>
</body>
</html>`;
  }

  const groupedByFile: Record<string, typeof issueState.issues> = {};
  for (const issue of issueState.issues) {
    const filePath = issue.element.filePath;
    if (!groupedByFile[filePath]) {
      groupedByFile[filePath] = [];
    }
    groupedByFile[filePath].push(issue);
  }

  const errorCount = issueState.issues.filter((issue) => issue.severity === 'error').length;
  const warningCount = issueState.issues.filter((issue) => issue.severity === 'warning').length;

  let html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>CBCC Report - ${issueState.issues.length} Issue(s)</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; padding: 2rem; max-width: 1200px; margin: 0 auto; background: #f9fafb; }
    .header { background: white; padding: 2rem; border-radius: 8px; margin-bottom: 2rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .summary { display: flex; gap: 2rem; margin-top: 1rem; }
    .stat { flex: 1; }
    .stat-value { font-size: 2rem; font-weight: bold; }
    .stat-label { color: #6b7280; font-size: 0.875rem; }
    .error { color: #ef4444; }
    .warning { color: #f59e0b; }
    .file-section { background: white; padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .file-header { font-size: 1.25rem; font-weight: bold; margin-bottom: 1rem; color: #111827; }
    .issue { padding: 1rem; border-left: 4px solid #e5e7eb; margin-bottom: 1rem; background: #f9fafb; }
    .issue.error { border-left-color: #ef4444; }
    .issue.warning { border-left-color: #f59e0b; }
    .issue-header { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.5rem; }
    .issue-severity { padding: 0.25rem 0.75rem; border-radius: 4px; font-size: 0.75rem; font-weight: bold; text-transform: uppercase; }
    .issue-severity.error { background: #fee2e2; color: #991b1b; }
    .issue-severity.warning { background: #fef3c7; color: #92400e; }
    .issue-name { font-weight: bold; color: #111827; }
    .issue-meta { color: #6b7280; font-size: 0.875rem; margin-top: 0.5rem; }
    .issue-message { margin-top: 0.5rem; color: #374151; }
    .issue-browsers { margin-top: 0.5rem; color: #6b7280; font-size: 0.875rem; }
    .issue-mdn { margin-top: 0.5rem; }
    .issue-mdn a { color: #3b82f6; text-decoration: none; }
    .issue-mdn a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Cross-Browser Compatibility Report</h1>
    <div class="summary">
      <div class="stat">
        <div class="stat-value">${issueState.issues.length}</div>
        <div class="stat-label">Total Issues</div>
      </div>
      <div class="stat">
        <div class="stat-value error">${errorCount}</div>
        <div class="stat-label">Errors</div>
      </div>
      <div class="stat">
        <div class="stat-value warning">${warningCount}</div>
        <div class="stat-label">Warnings</div>
      </div>
      <div class="stat">
        <div class="stat-value">${Object.keys(groupedByFile).length}</div>
        <div class="stat-label">Files Affected</div>
      </div>
    </div>
    <div style="margin-top: 1rem; color: #6b7280; font-size: 0.875rem;">
      Generated at: ${new Date().toLocaleString()}
    </div>
  </div>`;

  for (const [filePath, issues] of Object.entries(groupedByFile)) {
    html += `\n  <div class="file-section">
    <div class="file-header">📄 ${filePath}</div>`;

    for (const issue of issues) {
      html += `\n    <div class="issue ${issue.severity}">
      <div class="issue-header">
        <span class="issue-severity ${issue.severity}">${issue.severity}</span>
        <span class="issue-name">${escapeHtml(issue.element.name)}</span>
        <span style="color: #6b7280; font-size: 0.875rem;">(${issue.element.type})</span>
      </div>
      <div class="issue-meta">Line ${issue.element.line}, Column ${issue.element.column}</div>
      <div class="issue-message">${escapeHtml(issue.message)}</div>`;

      if (issue.incompatibleBrowsers.length > 0) {
        html += `\n      <div class="issue-browsers">
        Incompatible browsers: ${issue.incompatibleBrowsers.map((bv) => `<strong>${escapeHtml(bv.browser)} ${escapeHtml(bv.version)}</strong>`).join(', ')}
      </div>`;
      }

      if (issue.mdnUrl) {
        html += `\n      <div class="issue-mdn">
        <a href="${escapeHtml(issue.mdnUrl)}" target="_blank">View on MDN →</a>
      </div>`;
      }

      html += `\n    </div>`;
    }

    html += `\n  </div>`;
  }

  html += `\n</body>
</html>`;

  return html;
};

const escapeHtml = (text: string): string => {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;',
  };
  return text.replace(/[&<>"']/g, (m) => map[m] || m);
};

export const outputReport = (
  state: ReportState,
  options: ReportOptions
): void => {
  if (state.format === 'console') {
    console.log(state.content);
    return;
  }

  // For JSON and HTML formats, write to file
  const outputPath = options.outputPath || getDefaultOutputPath(state.format);
  const resolvedPath = resolve(outputPath);
  writeFileSync(resolvedPath, state.content, 'utf-8');
  console.log(`Report written to: ${resolvedPath}`);
};

const getDefaultOutputPath = (format: 'json' | 'html'): string => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  return format === 'json' ? `cbcc-report-${timestamp}.json` : `cbcc-report-${timestamp}.html`;
};

