/**
 * CLI Concept - Tests
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./actions.ts
 *   - ./state.ts
 *
 * Related Documentation:
 *   - Spec: ./cli.spec.md
 */

import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import * as actions from './actions.js';
import { initialCLIState, type CLIOptions, type CLIConfig } from './state.js';

// BufferEncoding type - matches Node.js fs.readFileSync encoding parameter
type BufferEncoding = Parameters<typeof import('fs').readFileSync>[1] extends string
  ? Parameters<typeof import('fs').readFileSync>[1]
  : 'utf8' | 'ascii' | 'utf-8' | 'utf16le' | 'ucs2' | 'ucs-2' | 'base64' | 'base64url' | 'latin1' | 'binary' | 'hex';

// Mock fs module
const mockExistsSync = jest.fn<(path: string) => boolean>();
const mockReadFileSync = jest.fn<(path: string, encoding?: BufferEncoding) => string>();
const mockResolve = jest.fn<(...paths: string[]) => string>();

jest.mock('fs', () => {
  return {
    existsSync: mockExistsSync,
    readFileSync: mockReadFileSync,
  };
});

jest.mock('path', () => {
  return {
    resolve: mockResolve,
  };
});

describe('CLI Concept', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockExistsSync.mockReset();
    mockReadFileSync.mockReset();
    mockResolve.mockReset();
    // Default implementation: return path as-is (for resolve, return first argument)
    mockResolve.mockImplementation((...paths: string[]) => paths[0] || '');
  });

  describe('parseArgs', () => {
    it('TC-001: should parse basic arguments correctly', () => {
      const args = [
        'node',
        'cbcc',
        './src',
        '--targets',
        'last 2 versions',
        '--output',
        'json',
      ];
      const result = actions.parseArgs(args);

      expect(result.interactive).toBe(false);
      expect(result.options.directory).toBe('./src');
      expect(result.options.targets).toEqual(['last 2 versions']);
      expect(result.options.output).toBe('json');
    });

    it('should parse output-path option correctly', () => {
      const args = [
        'node',
        'cbcc',
        './src',
        '--targets',
        'last 2 versions',
        '--output',
        'json',
        '--output-path',
        './report.json',
      ];
      const result = actions.parseArgs(args);

      expect(result.interactive).toBe(false);
      expect(result.options.outputPath).toBe('./report.json');
    });

    it('TC-002: should set interactive=true when no directory is provided', () => {
      const args = ['node', 'cbcc'];
      const result = actions.parseArgs(args);

      expect(result.interactive).toBe(true);
      expect(result.options.directory).toBe('');
    });

    it('TC-002: should set interactive=true when no targets are provided', () => {
      const args = ['node', 'cbcc', './src'];
      const result = actions.parseArgs(args);

      expect(result.interactive).toBe(true);
      expect(result.options.directory).toBe('./src');
    });
  });

  describe('loadConfig', () => {
    it('TC-004: should load config file correctly', () => {
      const mockConfig = {
        targets: ['last 2 versions'],
        exclude: ['**/__tests__/**'],
      };

      const configPath = 'cbcc.config.json';
      const resolvedPath = '/resolved/path/cbcc.config.json';

      // Mock resolve to return absolute path
      // Note: resolve accepts variable arguments, but we only pass one
      mockResolve.mockImplementation((...paths: string[]) => {
        const path = paths[0];
        if (path === configPath) {
          return resolvedPath;
        }
        return path || '';
      });
      // Mock existsSync to return true for the resolved path
      mockExistsSync.mockImplementation((path: string) => {
        return path === resolvedPath;
      });
      mockReadFileSync.mockReturnValue(JSON.stringify(mockConfig));

      const result = actions.loadConfig(configPath);

      expect(result).toEqual(mockConfig);
      expect(mockResolve).toHaveBeenCalledWith(configPath);
      expect(mockExistsSync).toHaveBeenCalledWith(resolvedPath);
      expect(mockReadFileSync).toHaveBeenCalledWith(resolvedPath, 'utf-8');
    });

    it('TC-005: should return null when config file does not exist', () => {
      mockExistsSync.mockReturnValue(false);

      const result = actions.loadConfig();

      expect(result).toBeNull();
    });
  });

  describe('mergeConfig', () => {
    it('TC-006: should merge CLI options and config file correctly', () => {
      const state = initialCLIState;
      const options: CLIOptions = {
        directory: './src',
        targets: ['last 2 versions'],
        output: 'json',
      };
      const config: CLIConfig = {
        targets: ['not dead'],
        exclude: ['**/__tests__/**'],
      };

      const result = actions.mergeConfig(state, options, config);

      expect(result.directory).toBe('./src');
      expect(result.targets).toEqual(['last 2 versions']); // CLI options take precedence
      expect(result.output).toBe('json');
    });

    it('should use config file values when CLI options are empty', () => {
      const state = initialCLIState;
      const options: CLIOptions = {
        directory: './src',
        targets: [],
        output: 'console',
      };
      const config: CLIConfig = {
        targets: ['not dead'],
      };

      const result = actions.mergeConfig(state, options, config);

      expect(result.targets).toEqual(['not dead']); // Use config when CLI is empty
    });
  });
});

