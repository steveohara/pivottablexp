import type { ExportFormat } from "./export";
import type { PivotData } from "./pivotdata";
/**
 * A value in the data: records are untyped by nature (they come from CSV, JSON,
 * HTML tables...), so this is deliberately loose.
 */
export type Value = any;
/** One row of input data, keyed by attribute name */
export type PivotRecord = Record<string, Value>;
/** The values of the row/column attributes that identify a row or column of the table */
export type Key = Value[];
export type Sorter = (a: Value, b: Value) => number;
/** Either a map of attribute name to sorter, or a function returning the sorter of an attribute */
export type Sorters = Record<string, Sorter> | ((attr: string) => Sorter | undefined | null | void);
export type RecordCallback = (record: PivotRecord) => void;
/** What can be pivoted: an array of objects, an array of arrays (the first being the header), a function, or an HTML table */
export type PivotInput = PivotRecord[] | Value[][] | ((callback: RecordCallback) => void) | JQuery;
export type DerivedAttributes = Record<string, (record: PivotRecord) => Value>;
export type Order = "key_a_to_z" | "value_a_to_z" | "value_z_to_a";
/** Accumulates the records of one cell of the table */
export interface Aggregator {
    push(record: PivotRecord): void;
    value(): Value;
    format(x: Value): string;
    /** The number of attributes this aggregator still needs from the UI */
    numInputs?: number;
    /** Only set by "fraction of" aggregators */
    inner?: Aggregator;
}
/** Creates the aggregator of a single cell; the arguments are not passed when only numInputs is wanted */
export type AggregatorInstanceFactory = (data?: PivotData, rowKey?: Key, colKey?: Key) => Aggregator;
/** Given the chosen attributes, produces the factory of aggregators of cells */
export type AggregatorFactory = (attrs?: string[]) => AggregatorInstanceFactory;
export type Formatter = (x: Value) => string;
export interface LocaleStrings {
    renderError: string;
    computeError: string;
    uiRenderError: string;
    selectAll: string;
    selectNone: string;
    tooMany: string;
    filterResults: string;
    /** The label of the box in which a filter expression is typed */
    expression: string;
    /** An example shown in the empty expression box */
    expressionPlaceholder: string;
    apply: string;
    cancel: string;
    /** Tooltip of Select All, in a filter box */
    tipSelectAll: string;
    /** Tooltip of Select None, in a filter box */
    tipSelectNone: string;
    /** Tooltip of Apply, in a filter box */
    tipApply: string;
    /** Tooltip of Cancel, in a filter box */
    tipCancel: string;
    /** The first words of the tooltip of the row sort arrow ("Rows: sorted by name, A to Z") */
    tipRows: string;
    /** The first words of the tooltip of the column sort arrow */
    tipColumns: string;
    /** What follows "Rows: " while the labels are sorted by name */
    tipOrderByName: string;
    /** What follows "Rows: " while sorted by the totals, smallest first */
    tipOrderByTotalUp: string;
    /** What follows "Rows: " while sorted by the totals, largest first */
    tipOrderByTotalDown: string;
    /** The second line of the tooltip of a sort arrow */
    tipOrderChange: string;
    /** Tooltip of the arrow that shows or hides the controls (the viewer) */
    tipToggleControls: string;
    /** Tooltip of the box that filters the rows by the value of the Totals column */
    tipRowTotals: string;
    /** Tooltip of the arrow in a column header that filters the rows by the values of that column */
    tipColumnFilter: string;
    /** Tooltip of the buttons that download the table as a CSV or Excel file (followed by the format) */
    tipExport: string;
    /** for the table renderer */
    totals: string;
    /** for the gchart renderer */
    vs: string;
    by: string;
}
export type Renderer = (pivotData: PivotData, opts?: RendererOptions) => HTMLElement | JQuery;
export type RendererOptions = Record<string, any> & {
    localeStrings?: Partial<LocaleStrings>;
};
export interface Locale {
    aggregators: Record<string, AggregatorFactory>;
    renderers: Record<string, Renderer>;
    localeStrings: Partial<LocaleStrings>;
    /** Names of the optional chart renderers, set by the locales that translate them */
    c3_renderers?: Record<string, Renderer>;
    d3_renderers?: Record<string, Renderer>;
    gchart_renderers?: Record<string, Renderer>;
}
export interface PivotDataOptions {
    aggregator?: AggregatorInstanceFactory;
    aggregatorName?: string;
    cols?: string[];
    rows?: string[];
    vals?: string[];
    sorters?: Sorters;
    rowOrder?: Order;
    colOrder?: Order;
    derivedAttributes?: DerivedAttributes;
    filter?: (record: PivotRecord) => boolean;
}
/** Options of $.fn.pivot() */
export interface PivotOptions extends PivotDataOptions {
    dataClass?: typeof PivotData;
    renderer?: Renderer;
    rendererOptions?: RendererOptions;
    localeStrings?: Partial<LocaleStrings>;
}
/** The part of the options that the user changes by interacting with the UI */
export interface PivotUIState {
    cols?: string[];
    rows?: string[];
    vals?: string[];
    rowOrder?: Order;
    colOrder?: Order;
    exclusions?: Record<string, Value[]>;
    inclusions?: Record<string, Value[]>;
    /**
     * Filter expressions by attribute name, for example `{ Age: ">= 30 and < 50" }`. A record is only
     * shown when its value passes the expression. While an attribute has one, its ticked values are
     * switched off in the filter box (and ignored), and count again when the expression is cleared.
     * Default: none.
     */
    expressions?: Record<string, string>;
    /**
     * A filter expression for the Totals column (the total of each row, as the aggregator calculates
     * it), for example `">= 100"`. Rows whose total does not pass it are left out, and the totals of the
     * rest are worked out again. Does nothing while there are no row attributes. Default: "" (no filter).
     */
    rowTotalsExpression?: string;
    /**
     * Filter expressions for the columns of the table, by column label, for example `{ Q1: ">= 3" }`.
     * Rows whose cell in that column does not pass the expression are left out (the cell is the value
     * the aggregator gives, an empty cell is empty). A column that has several column attributes is
     * named by its labels joined with " / ", for example `"2020 / Q1"`. The column headers stay, and the
     * totals of the rest are worked out again. A label that is not a column is ignored, and is kept for
     * when it is. Does nothing while there are no row attributes. Default: none.
     */
    columnExpressions?: Record<string, string>;
    aggregatorName?: string;
    rendererName?: string;
}
/** Options of $.fn.pivotUI() */
export interface PivotUIOptions extends PivotUIState, PivotDataOptions {
    derivedAttributes?: DerivedAttributes;
    aggregators?: Record<string, AggregatorFactory>;
    renderers?: Record<string, Renderer>;
    rendererOptions?: RendererOptions;
    localeStrings?: Partial<LocaleStrings>;
    hiddenAttributes?: string[];
    hiddenFromAggregators?: string[];
    hiddenFromDragDrop?: string[];
    /** Attributes with more distinct values than this have no filter menu */
    menuLimit?: number;
    dataClass?: typeof PivotData;
    /** true, false, "auto" or the number of characters of attribute names above which the list is vertical */
    unusedAttrsVertical?: boolean | "auto" | number;
    /** Keep the attributes that are not used in alphabetical order */
    autoSortUnusedAttrs?: boolean;
    /** Sort the attribute names, so that the dropdowns of the aggregators are in alphabetical order */
    sortAttributes?: boolean;
    /** Save the UI state to localStorage under this key, and restore it from there */
    storageKey?: string | null;
    /**
     * Buttons that download what the table shows (the rows and columns left after the filters, in their
     * order, with the totals) as a file: `"csv"` and/or `"xlsx"`. The Excel button only appears while
     * SheetJS (the global `XLSX`) is loaded. Default: `[]` (no buttons).
     */
    exportFormats?: ExportFormat[];
    /** The name of the downloaded file, without its extension. Default: `"pivot"` */
    exportFileName?: string;
    onRefresh?: ((config: PivotUIOptions) => void) | null;
    showUI?: boolean;
    /** For backwards compatibility, the same as inclusions */
    inclusionsInfo?: Record<string, Value[]>;
}
export interface PivotUtilities {
    aggregatorTemplates: typeof import("./aggregators").aggregatorTemplates;
    aggregators: Record<string, AggregatorFactory>;
    renderers: Record<string, Renderer>;
    derivers: typeof import("./derivers").derivers;
    locales: Record<string, Locale>;
    naturalSort: Sorter;
    numberFormat: typeof import("./utils").numberFormat;
    sortAs: typeof import("./utils").sortAs;
    PivotData: typeof PivotData;
    extractState: typeof import("./state").extractState;
    loadState: typeof import("./state").loadState;
    saveState: typeof import("./state").saveState;
    clearSavedState: typeof import("./state").clearSavedState;
    /** Set by the renderer files that have been loaded */
    c3_renderers?: Record<string, Renderer>;
    d3_renderers?: Record<string, Renderer>;
    gchart_renderers?: Record<string, Renderer>;
    plotly_renderers?: Record<string, Renderer>;
    export_renderers?: Record<string, Renderer>;
}
declare global {
    interface JQueryStatic {
        pivotUtilities: PivotUtilities;
    }
    interface JQuery {
        pivot(input: PivotInput, opts?: PivotOptions, locale?: string): JQuery;
        pivotUI(input: PivotInput, opts?: PivotUIOptions, overwrite?: boolean, locale?: string): JQuery;
        heatmap(scope?: "heatmap" | "rowheatmap" | "colheatmap", opts?: RendererOptions): JQuery;
        barchart(opts?: RendererOptions): JQuery;
    }
}
