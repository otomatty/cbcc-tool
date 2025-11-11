/**
 * BrowserTarget Concept - State
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - None
 *
 * Related Documentation:
 *   - Spec: ./browserTarget.spec.md
 */

export interface BrowserVersion {
  browser: string;
  version: string;
}

export interface BrowserTargetState {
  queries: string[];
  resolved: BrowserVersion[];
  resolvedAt: Date | null;
}

export const initialBrowserTargetState: BrowserTargetState = {
  queries: [],
  resolved: [],
  resolvedAt: null,
};

