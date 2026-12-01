import type { PivotData } from "./pivotdata";
import type { LocaleStrings, RendererOptions, Value } from "./types";
export type ClickCallback = (e: MouseEvent, value: Value, filters: Record<string, Value>, pivotData: PivotData) => void;
export interface TableRendererOptions {
    table?: {
        clickCallback?: ClickCallback | null;
        rowTotals?: boolean;
        colTotals?: boolean;
    };
    localeStrings?: Partial<LocaleStrings>;
}
/** Default Renderer for hierarchical table layout */
export declare function pivotTableRenderer(pivotData: PivotData, inputOpts?: RendererOptions): HTMLTableElement;
