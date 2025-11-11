/**
 * Report Concept - State
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - None
 *
 * Related Documentation:
 *   - Spec: ./report.spec.md
 */

export interface ReportOptions {
  format: 'console' | 'json' | 'html';
  outputPath?: string;
}

export interface ReportState {
  content: string;
  format: 'console' | 'json' | 'html';
  generatedAt: Date | null;
}

export const initialReportState: ReportState = {
  content: '',
  format: 'console',
  generatedAt: null,
};

