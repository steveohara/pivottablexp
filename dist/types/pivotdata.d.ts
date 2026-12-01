import type { Aggregator, AggregatorInstanceFactory, DerivedAttributes, Key, Order, PivotDataOptions, PivotInput, PivotRecord, RecordCallback, Sorter, Sorters, Value } from "./types";
/** The text a row or column key is stored under (the keys of rowTotals and colTotals) */
export declare const flatten: (key: Key) => string;
/**
 * Data Model class: accumulates the records into a tree of aggregators,
 * indexed by the (flattened) row and column keys
 */
export declare class PivotData {
    input: PivotInput;
    aggregator: AggregatorInstanceFactory;
    aggregatorName: string;
    colAttrs: string[];
    rowAttrs: string[];
    valAttrs: string[];
    sorters: Sorters;
    rowOrder: Order;
    colOrder: Order;
    derivedAttributes: DerivedAttributes;
    filter: (record: PivotRecord) => boolean;
    tree: Record<string, Record<string, Aggregator>>;
    rowKeys: Key[];
    colKeys: Key[];
    rowTotals: Record<string, Aggregator>;
    colTotals: Record<string, Aggregator>;
    allTotal: Aggregator;
    sorted: boolean;
    constructor(input: PivotInput, opts?: PivotDataOptions);
    /** Calls f with every record of the input: arrays, functions or jQuery selections of tables */
    static forEachRecord(input: PivotInput, derivedAttributes: DerivedAttributes | undefined, f: RecordCallback): void;
    forEachMatchingRecord(criteria: Record<string, Value>, callback: RecordCallback): void;
    arrSort: (attrs: string[]) => Sorter;
    sortKeys: () => void;
    getColKeys: () => Key[];
    getRowKeys: () => Key[];
    /** This code is called in a tight loop */
    processRecord(record: PivotRecord): void;
    /** The aggregator of a cell; empty keys select the totals */
    getAggregator: (rowKey: Key, colKey: Key) => Aggregator;
}
