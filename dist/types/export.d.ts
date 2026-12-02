import type { PivotData } from "./pivotdata";
import type { Value } from "./types";
export type ExportFormat = "csv" | "xlsx";
export interface ExportGridOptions {
    /** A Totals column on the right, as the table has. Default: true */
    rowTotals?: boolean;
    /** A Totals row at the bottom, as the table has. Default: true */
    colTotals?: boolean;
    /** The text of the Totals header. Default: "Totals" */
    totalsLabel?: string;
}
/** The part of SheetJS (https://sheetjs.com) that is used */
export interface XlsxLibrary {
    utils: {
        aoa_to_sheet(rows: unknown[][]): unknown;
        book_new(): unknown;
        book_append_sheet(book: unknown, sheet: unknown, name: string): void;
    };
    write(book: unknown, options: {
        bookType: "xlsx";
        type: "array";
    }): BlobPart;
}
declare global {
    interface Window {
        /** SheetJS, when the page has loaded it */
        XLSX?: XlsxLibrary;
    }
}
/** SheetJS, if the page loaded it. Looked up each time, so the order of the script tags does not matter. */
export declare function getXlsx(): XlsxLibrary | null;
/**
 * The table as rows of cells, laid out as it is on the screen: a line for each column attribute (its
 * name, then the label of every column), a line of row attribute names, a line for each row of the
 * table (its labels, then its values and its total) and the totals line. Row labels are repeated on every
 * line, not left blank under the first, so each line stands alone. Values are the numbers the
 * aggregators give, not the text they are formatted as.
 */
export declare function pivotGrid(pivotData: PivotData, opts?: ExportGridOptions): Value[][];
/**
 * The grid as CSV text (RFC 4180: comma separated, CRLF line ends, fields with a comma, quote or line
 * break in quotes). A text that a spreadsheet would run as a formula gets an apostrophe in front of it.
 */
export declare function toCsv(grid: Value[][]): string;
/** The grid as an .xlsx workbook with one sheet. Text stays text, numbers are numbers. */
export declare function toXlsx(grid: Value[][], lib: XlsxLibrary, sheetName?: string): Blob;
/** A file name with nothing in it that a file system or a browser would refuse */
export declare function safeFileName(name: string | null | undefined): string;
/**
 * Saves the grid as a download, named fileName with the extension of the format. Returns false (and
 * saves nothing) for an Excel file when SheetJS is not loaded.
 */
export declare function exportGrid(grid: Value[][], format: ExportFormat, fileName: string): boolean;
