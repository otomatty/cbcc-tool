/**
 * CLI Concept - Actions
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./state.ts
 *
 * Related Documentation:
 *   - Spec: ./cli.spec.md
 */

import type { CLIState, CLIOptions, CLIConfig } from './state.js';
import { Command } from 'commander';
import inquirer from 'inquirer';
import { readFileSync, existsSync } from 'fs';
import { resolve } from 'path';

export const parseArgs = (args: string[]): { options: CLIOptions; interactive: boolean } => {
  const program = new Command();

  program
    .name('cbcc')
    .description('Cross-Browser Compatibility Checker')
    .argument('[directory]', 'Directory to analyze')
    .option('-t, --targets <browsers...>', 'Target browsers (Browserslist query)')
    .option('-o, --output <type>', 'Output format', 'console')
    .option('-p, --output-path <path>', 'Output file path (for json/html format)')
    .option('-c, --config <path>', 'Config file path')
    .parse(args);

  const opts = program.opts();
  const directory = program.args[0];

  // Type guard functions for commander options
  const getStringOption = (value: unknown): string | undefined => {
    return typeof value === 'string' ? value : undefined;
  };

  const getTargetsOption = (value: unknown): string | string[] | undefined => {
    if (Array.isArray(value)) {
      return value.filter((v): v is string => typeof v === 'string');
    }
    if (typeof value === 'string') {
      return value;
    }
    return undefined;
  };

  // If no directory is provided, use interactive mode
  if (!directory) {
    const outputPath = getStringOption(opts['outputPath']);
    return {
      options: {
        directory: '',
        targets: [],
        output: 'console',
        ...(outputPath !== undefined && { outputPath }),
      },
      interactive: true,
    };
  }

  // If targets are not provided, use interactive mode
  const targets = getTargetsOption(opts['targets']);
  if (!targets || (Array.isArray(targets) && targets.length === 0)) {
    const output = getStringOption(opts['output']);
    const isValidOutput = output === 'console' || output === 'json' || output === 'html';
    const outputPath = getStringOption(opts['outputPath']);
    const configPath = getStringOption(opts['config']);
    return {
      options: {
        directory,
        targets: [],
        output: isValidOutput ? output : 'console',
        ...(outputPath !== undefined && { outputPath }),
        ...(configPath !== undefined && { configPath }),
      },
      interactive: true,
    };
  }

  const output = getStringOption(opts['output']);
  const isValidOutput = output === 'console' || output === 'json' || output === 'html';
  const outputPath = getStringOption(opts['outputPath']);
  const configPath = getStringOption(opts['config']);
  return {
    options: {
      directory,
      targets: Array.isArray(targets) ? targets : [targets],
      output: isValidOutput ? output : 'console',
      ...(outputPath !== undefined && { outputPath }),
      ...(configPath !== undefined && { configPath }),
    },
    interactive: false,
  };
};

interface PromptAnswers {
  directory: string;
  browsers: string[];
  browserVersions: string;
  output: 'console' | 'json' | 'html';
  outputPath?: string;
}

export const promptUser = async (): Promise<CLIOptions> => {
  const questions = [
    {
      type: 'input',
      name: 'directory',
      message: 'どのディレクトリを解析しますか？ (例: ./src)',
      validate: (input: string) => {
        if (!input.trim()) {
          return 'ディレクトリパスを入力してください';
        }
        return true;
      },
    },
    {
      type: 'checkbox',
      name: 'browsers',
      message: 'どのブラウザとの互換性をチェックしますか？ (スペースキーで複数選択)',
      choices: [
        { name: 'Chrome', value: 'chrome' },
        { name: 'Firefox', value: 'firefox' },
        { name: 'Safari', value: 'safari' },
        { name: 'Edge', value: 'edge' },
      ],
      validate: (input: string[]) => {
        if (input.length === 0) {
          return '少なくとも1つのブラウザを選択してください';
        }
        return true;
      },
    },
    {
      type: 'input',
      name: 'browserVersions',
      message: 'ブラウザのバージョン指定は？ (例: > 115, ESR, last 2 versions)',
      default: 'last 2 versions',
    },
    {
      type: 'list',
      name: 'output',
      message: 'レポートの出力形式を選択してください。',
      choices: [
        { name: 'コンソールに表示', value: 'console' },
        { name: 'JSONファイルに出力', value: 'json' },
        { name: 'HTMLファイルに出力', value: 'html' },
      ],
    },
    {
      type: 'input',
      name: 'outputPath',
      message: '出力ファイルのパスを指定してください（空白の場合はデフォルト）',
      when: (answers: PromptAnswers) => {
        return answers.output === 'json' || answers.output === 'html';
      },
    },
  ];

  // @ts-expect-error - inquirer types are complex, but runtime is correct
  const answers = await inquirer.prompt<PromptAnswers>(questions);

  // Build targets array from browser selections and version
  const targets: string[] = [];
  if (answers.browsers.length > 0) {
    answers.browsers.forEach((browser: string) => {
      targets.push(`${browser} ${answers.browserVersions}`);
    });
  } else {
    targets.push(answers.browserVersions);
  }

  return {
    directory: answers.directory,
    targets,
    output: answers.output,
    ...(answers.outputPath && { outputPath: answers.outputPath }),
  };
};

export const loadConfig = (configPath?: string): CLIConfig | null => {
  const paths = configPath
    ? [resolve(configPath)]
    : [resolve('cbcc.config.json'), resolve('.cbcc.config.json')];

  for (const path of paths) {
    if (existsSync(path)) {
      try {
        const content = readFileSync(path, 'utf-8');
        return JSON.parse(content) as CLIConfig;
      } catch (error) {
        console.warn(`Failed to load config file: ${path}`, error);
        return null;
      }
    }
  }

  return null;
};

export const mergeConfig = (
  _state: CLIState,
  options: CLIOptions,
  config: CLIConfig | null
): CLIOptions => {
  if (!config) {
    return options;
  }

  const mergedOptions: CLIOptions = {
    directory: options.directory || '',
    targets: options.targets.length > 0 ? options.targets : config.targets || [],
    output: options.output,
  };

  if (options.outputPath !== undefined) {
    mergedOptions.outputPath = options.outputPath;
  }

  if (options.configPath !== undefined) {
    mergedOptions.configPath = options.configPath;
  }

  return mergedOptions;
};

