/*
 * Export of the table as it is shown: the same rows and columns, in the same order, with the filters
 * applied, as a CSV file or an Excel (.xlsx) workbook. The Excel file needs SheetJS (the global XLSX)
 * to have been loaded by the page; without it only CSV is offered.
 */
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
  write(book: unknown, options: { bookType: "xlsx"; type: "array" }): BlobPart;
}

declare global {
  interface Window {
    /** SheetJS, when the page has loaded it */
    XLSX?: XlsxLibrary;
  }
}

const XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
const CSV_TYPE = "text/csv;charset=utf-8";

/** SheetJS, if the page loaded it. Looked up each time, so the order of the script tags does not matter. */
export function getXlsx(): XlsxLibrary | null {
  const lib = typeof window === "undefined" ? undefined : window.XLSX;
  return lib && typeof lib.write === "function" && typeof lib.utils?.aoa_to_sheet === "function"
    ? lib
    : null;
}

/** A value as it goes into the file: empty for nothing, and for a number that is not a number */
function cellValue(value: Value): Value {
  if (value == null) return "";
  if (typeof value === "number" && !Number.isFinite(value)) return "";
  return value;
}

/**
 * The table as rows of cells, laid out as it is on the screen: a line for each column attribute (its
 * name, then the label of every column), a line of row attribute names, a line for each row of the
 * table (its labels, then its values and its total) and the totals line. Row labels are repeated on every
 * line, not left blank under the first, so each line stands alone. Values are the numbers the
 * aggregators give, not the text they are formatted as.
 */
export function pivotGrid(pivotData: PivotData, opts: ExportGridOptions = {}): Value[][] {
  const { rowAttrs, colAttrs } = pivotData;
  const { rowTotals = true, colTotals = true, totalsLabel = "Totals" } = opts;
  const rowKeys = pivotData.getRowKeys();
  const colKeys = pivotData.getColKeys();
  // the same rules as the table renderer for when the totals are there
  const showRowTotals = rowTotals || colAttrs.length === 0;
  const showColTotals = colTotals || rowAttrs.length === 0;
  const left = Math.max(rowAttrs.length, 1); // the columns that hold the row labels
  const value = (rowKey: Value[], colKey: Value[]) =>
    cellValue(pivotData.getAggregator(rowKey, colKey).value());

  const grid: Value[][] = [];

  colAttrs.forEach((attr, j) => {
    const line: Value[] = Array(left).fill("");
    line[left - 1] = attr;
    for (const colKey of colKeys) line.push(colKey[j] ?? "");
    if (showRowTotals) line.push(j === 0 ? totalsLabel : "");
    grid.push(line);
  });

  if (rowAttrs.length > 0) {
    const line: Value[] = [...rowAttrs];
    for (let i = 0; i < colKeys.length; i++) line.push("");
    if (showRowTotals) line.push(colAttrs.length === 0 ? totalsLabel : "");
    grid.push(line);
  }

  for (const rowKey of rowKeys) {
    const line: Value[] = [...rowKey];
    for (const colKey of colKeys) line.push(value(rowKey, colKey));
    if (showRowTotals) line.push(value(rowKey, []));
    grid.push(line);
  }

  if (showColTotals) {
    const line: Value[] = Array(left).fill("");
    line[0] = totalsLabel;
    for (const colKey of colKeys) line.push(value([], colKey));
    if (showRowTotals) line.push(value([], []));
    grid.push(line);
  }

  return grid;
}

// A cell that starts with one of these is read by a spreadsheet as a formula, and the data is not
// trusted. A plain number such as "-5" is harmless, so it is left alone.
const formulaStart = /^[=+\-@\t\r]/;
const plainNumber = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

function csvField(value: Value): string {
  if (typeof value === "number") return String(value);
  let text = String(value);
  // an apostrophe in front stops a spreadsheet running the text as a formula
  if (typeof value === "string" && formulaStart.test(text) && !plainNumber.test(text)) {
    text = "'" + text;
  }
  return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
}

/**
 * The grid as CSV text (RFC 4180: comma separated, CRLF line ends, fields with a comma, quote or line
 * break in quotes). A text that a spreadsheet would run as a formula gets an apostrophe in front of it.
 */
export function toCsv(grid: Value[][]): string {
  return grid.map((line) => line.map(csvField).join(",") + "\r\n").join("");
}

/** The grid as an .xlsx workbook with one sheet. Text stays text, numbers are numbers. */
export function toXlsx(grid: Value[][], lib: XlsxLibrary, sheetName = "Pivot"): Blob {
  // an empty text is no cell at all, so the sheet has nothing in the blank corners
  const rows = grid.map((line) => line.map((v) => (v === "" ? null : v)));
  const book = lib.utils.book_new();
  lib.utils.book_append_sheet(book, lib.utils.aoa_to_sheet(rows), sheetName);
  return new Blob([lib.write(book, { bookType: "xlsx", type: "array" })], { type: XLSX_TYPE });
}

/** A file name with nothing in it that a file system or a browser would refuse */
export function safeFileName(name: string | null | undefined): string {
  const cleaned = Array.from(name ?? "", (c) => (c.charCodeAt(0) < 32 ? "_" : c))
    .join("")
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/^[\s.]+|[\s.]+$/g, "");
  return cleaned || "pivot";
}

function download(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Saves the grid as a download, named fileName with the extension of the format. Returns false (and
 * saves nothing) for an Excel file when SheetJS is not loaded.
 */
export function exportGrid(grid: Value[][], format: ExportFormat, fileName: string): boolean {
  const name = safeFileName(fileName);
  if (format === "xlsx") {
    const lib = getXlsx();
    if (!lib) return false;
    download(toXlsx(grid, lib), name + ".xlsx");
  } else {
    // the byte order mark makes Excel read the file as UTF-8, and it is not seen by other programs
    download(new Blob(["\ufeff", toCsv(grid)], { type: CSV_TYPE }), name + ".csv");
  }
  return true;
}
