import type { PivotUIOptions, PivotUIState } from "./types";

/*
 * UI state persistence (used by the "storageKey" option of pivotUI)
 */

// The only options that are saved and restored: everything the user can
// change by interacting with the UI, and nothing that is a function.
const stateKeys = [
  "cols",
  "rows",
  "vals",
  "rowOrder",
  "colOrder",
  "exclusions",
  "inclusions",
  "expressions",
  "rowTotalsExpression",
  "columnExpressions",
  "aggregatorName",
  "rendererName",
] as const;

/** A plain copy of the part of the options that the user can change through the UI */
export function extractState(opts?: PivotUIState | PivotUIOptions | null): PivotUIState {
  const state: Record<string, unknown> = {};
  for (const key of stateKeys) {
    if (opts?.[key] != null) state[key] = opts[key];
  }
  return JSON.parse(JSON.stringify(state)) as PivotUIState;
}

function getStorage(): Storage | null {
  try {
    return window.localStorage ?? null;
  } catch {
    // access to localStorage can throw, e.g. when cookies are blocked
    return null;
  }
}

function logError(e: unknown): void {
  console.error(e instanceof Error ? e.stack : e);
}

export function loadState(key?: string | null): PivotUIState | null {
  if (!key) return null;
  try {
    const json = getStorage()?.getItem(key);
    return json ? extractState(JSON.parse(json)) : null;
  } catch (e) {
    logError(e);
    return null;
  }
}

export function saveState(
  key: string | null | undefined,
  opts: PivotUIState | PivotUIOptions,
): void {
  if (!key) return;
  try {
    getStorage()?.setItem(key, JSON.stringify(extractState(opts)));
  } catch (e) {
    logError(e); // e.g. storage quota exceeded
  }
}

export function clearSavedState(key?: string | null): void {
  if (!key) return;
  try {
    getStorage()?.removeItem(key);
  } catch (e) {
    logError(e);
  }
}
