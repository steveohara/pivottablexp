import type { PivotUIOptions, PivotUIState } from "./types";
/** A plain copy of the part of the options that the user can change through the UI */
export declare function extractState(opts?: PivotUIState | PivotUIOptions | null): PivotUIState;
export declare function loadState(key?: string | null): PivotUIState | null;
export declare function saveState(key: string | null | undefined, opts: PivotUIState | PivotUIOptions): void;
export declare function clearSavedState(key?: string | null): void;
