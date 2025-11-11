/**
 * CLI Concept - State
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - None
 *
 * Related Documentation:
 *   - Spec: ./cli.spec.md
 */

export interface CLIOptions {
  directory: string;
  targets: string[];
  output: 'console' | 'json' | 'html';
  outputPath?: string;
  configPath?: string;
}

export interface CLIConfig {
  targets?: string[];
  exclude?: string[];
  ignore?: Record<string, string[]>;
}

export interface CLIState {
  options: CLIOptions;
  config: CLIConfig | null;
  interactive: boolean;
}

export const initialCLIState: CLIState = {
  options: {
    directory: '',
    targets: [],
    output: 'console',
  },
  config: null,
  interactive: false,
};

