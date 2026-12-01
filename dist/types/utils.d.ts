import type { Formatter, Sorter, Sorters, Value } from "./types";
/**
 * An empty object for looking things up by text that comes from the data. It has no prototype, so a value
 * called "constructor" or "toString" is not mistaken for one of the properties that every object has.
 */
export declare function dictionary<T>(): Record<string, T>;
export declare function addSeparators(nStr: Value, thousandsSep: string, decimalSep: string): string;
export interface NumberFormatOptions {
    digitsAfterDecimal?: number;
    scaler?: number;
    thousandsSep?: string;
    decimalSep?: string;
    prefix?: string;
    suffix?: string;
}
export declare function numberFormat(inputOpts?: NumberFormatOptions): Formatter;
export declare const usFmt: Formatter;
export declare const usFmtInt: Formatter;
export declare const usFmtPct: Formatter;
export declare const naturalSort: Sorter;
/** A sorter that puts the given values first, in the given order, and everything else after them */
export declare function sortAs(order: Value[]): Sorter;
/** The sorter configured for an attribute, naturalSort by default */
export declare function getSort(sorters: Sorters | undefined | null, attr: string): Sorter;
/** Whether the value is a number, or a string that holds one (jQuery's removed $.isNumeric) */
export declare function isNumeric(value: unknown): boolean;
