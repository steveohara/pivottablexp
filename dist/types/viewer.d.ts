import type { PivotInput, PivotUIOptions, PivotUIState } from "./types";
export type ViewerAction = "save" | "reset" | "toggle";
export interface PivotViewerOptions {
    /** Where the state is remembered, by default the URL of the page */
    storageKey?: string;
    /** The initial state, by default the one embedded in the page */
    state?: PivotUIState | null;
    /** The name suggested when saving, by default the page title */
    fileName?: string | null;
    /** The key to press with Ctrl/Cmd for each action; false disables the shortcuts */
    keys?: Partial<Record<ViewerAction, string | false | null>> | false;
    /** Show links in labels */
    linkLabels?: boolean;
    /** Size the table to the window */
    fitToWindow?: boolean;
    /** Options for pivotUI */
    pivotUI?: PivotUIOptions;
}
export type ViewerActions = Record<ViewerAction, () => void>;
declare global {
    interface JQuery {
        pivotViewer(input: PivotInput, opts?: PivotViewerOptions): JQuery;
    }
}
