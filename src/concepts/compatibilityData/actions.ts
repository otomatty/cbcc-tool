/**
 * CompatibilityData Concept - Actions
 *
 * DEPENDENCY MAP:
 *
 * Dependencies (External files that this file imports):
 *   - ./state.ts
 *   - ../browserTarget/state.ts
 *
 * Related Documentation:
 *   - Spec: ./compatibilityData.spec.md
 */

import type {
  CompatibilityDataState,
  ProblematicItem,
  CompatibilityCategory,
} from './state.js';
import type { BrowserVersion } from '../browserTarget/state.js';
import bcd from '@mdn/browser-compat-data' with { type: 'json' };

export const loadBCD = (state: CompatibilityDataState): CompatibilityDataState => {
  return {
    ...state,
    bcdData: bcd,
    loadedAt: new Date(),
  };
};

export const buildProblematicList = (
  state: CompatibilityDataState,
  targetBrowsers: BrowserVersion[]
): CompatibilityDataState => {
  if (!state.bcdData) {
    return state;
  }

  const problematicList: ProblematicItem[] = [];

  // Helper function to check browser compatibility
  const isIncompatible = (support: unknown, browser: string, version: string): boolean => {
    if (typeof support !== 'object' || support === null) {
      return false;
    }

    const supportObj = support as Record<string, unknown>;
    const browserSupport = supportObj[browser];

    if (typeof browserSupport !== 'object' || browserSupport === null) {
      return false;
    }

    const browserSupportObj = browserSupport as Record<string, unknown>;
    const versionSupport = browserSupportObj[version];

    if (typeof versionSupport !== 'object' || versionSupport === null) {
      return false;
    }

    const versionSupportObj = versionSupport as Record<string, unknown>;
    const supportStatus = versionSupportObj['version_added'];

    // Return true if not supported (version_added is false or null)
    return supportStatus === false || supportStatus === null;
  };

  // Scan HTML elements
  const bcdDataObj = state.bcdData as Record<string, unknown>;
  const htmlData = (bcdDataObj['html'] as Record<string, unknown> | undefined)?.[
    'elements'
  ] as Record<string, unknown> | undefined;
  if (htmlData) {
    for (const [elementName, elementData] of Object.entries(htmlData)) {
      const elementDataObj = elementData as Record<string, unknown>;
      const compat = elementDataObj['__compat'] as Record<string, unknown> | undefined;
      const support = compat?.['support'];
      if (support) {
        const incompatibleBrowsers = targetBrowsers.filter((bv) =>
          isIncompatible(support, bv.browser, bv.version)
        );
        if (incompatibleBrowsers.length > 0) {
          problematicList.push({
            category: 'html',
            name: elementName,
            type: 'element',
            incompatibleBrowsers,
            mdnUrl: `https://developer.mozilla.org/en-US/docs/Web/HTML/Element/${elementName}`,
          });
        }
      }
    }
  }

  // Scan CSS properties
  const cssData = (bcdDataObj['css'] as Record<string, unknown> | undefined)?.[
    'properties'
  ] as Record<string, unknown> | undefined;
  if (cssData) {
    for (const [propertyName, propertyData] of Object.entries(cssData)) {
      const propertyDataObj = propertyData as Record<string, unknown>;
      const compat = propertyDataObj['__compat'] as Record<string, unknown> | undefined;
      const support = compat?.['support'];
      if (support) {
        const incompatibleBrowsers = targetBrowsers.filter((bv) =>
          isIncompatible(support, bv.browser, bv.version)
        );
        if (incompatibleBrowsers.length > 0) {
          problematicList.push({
            category: 'css',
            name: propertyName,
            type: 'property',
            incompatibleBrowsers,
            mdnUrl: `https://developer.mozilla.org/en-US/docs/Web/CSS/${propertyName}`,
          });
        }
      }
    }
  }

  // Scan JavaScript APIs
  const jsData = bcdDataObj['api'] as Record<string, unknown> | undefined;
  if (jsData) {
    for (const [apiName, apiData] of Object.entries(jsData)) {
      const apiDataObj = apiData as Record<string, unknown>;
      const compat = apiDataObj['__compat'] as Record<string, unknown> | undefined;
      const support = compat?.['support'];
      if (support) {
        const incompatibleBrowsers = targetBrowsers.filter((bv) =>
          isIncompatible(support, bv.browser, bv.version)
        );
        if (incompatibleBrowsers.length > 0) {
          problematicList.push({
            category: 'javascript',
            name: apiName,
            type: 'api',
            incompatibleBrowsers,
            mdnUrl: `https://developer.mozilla.org/en-US/docs/Web/API/${apiName}`,
          });
        }
      }
    }
  }

  return {
    ...state,
    problematicList,
  };
};

export const checkCompatibility = (
  state: CompatibilityDataState,
  category: CompatibilityCategory,
  name: string,
  browser: string,
  version: string
): boolean => {
  const item = state.problematicList.find(
    (item) => item.category === category && item.name === name
  );

  if (!item) {
    return true; // Not in problematic list, so it's compatible
  }

  // Check if the specific browser/version is incompatible
  return !item.incompatibleBrowsers.some(
    (bv) => bv.browser === browser && bv.version === version
  );
};

export const isProblematic = (
  state: CompatibilityDataState,
  category: CompatibilityCategory,
  name: string
): boolean => {
  return state.problematicList.some(
    (item) => item.category === category && item.name === name
  );
};

