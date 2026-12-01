import type { PivotRecord } from "./types";
/** Functions that create derived attributes, to be used as values of the derivedAttributes option */
export declare const derivers: {
    /** Bins a numeric attribute into bins of the given width */
    bin(col: string, binWidth: number): (record: PivotRecord) => number;
    /**
     * Formats a date attribute: %y year, %m month number, %n month name, %d day of month,
     * %w day name, %x day of week number, %H hours, %M minutes, %S seconds
     */
    dateFormat(col: string, formatString: string, utcOutput?: boolean, mthNames?: string[], dayNames?: string[]): (record: PivotRecord) => string;
};
