import type { AggregatorFactory, Formatter, Value } from "./types";
/** Builders of aggregators: call one with its parameters to get an entry for the aggregators option */
export declare const aggregatorTemplates: {
    count: (formatter?: Formatter) => AggregatorFactory;
    uniques: (fn: (uniq: Value[]) => Value, formatter?: Formatter) => AggregatorFactory;
    sum: (formatter?: Formatter) => AggregatorFactory;
    extremes: (mode: "min" | "max" | "first" | "last", formatter?: Formatter) => AggregatorFactory;
    quantile: (q: number, formatter?: Formatter) => AggregatorFactory;
    runningStat: (mode?: "mean" | "var" | "stdev", ddof?: number, formatter?: Formatter) => AggregatorFactory;
    sumOverSum: (formatter?: Formatter) => AggregatorFactory;
    sumOverSumBound80: (upper?: boolean, formatter?: Formatter) => AggregatorFactory;
    fractionOf: (wrapped: AggregatorFactory, type?: "total" | "row" | "col", formatter?: Formatter) => AggregatorFactory;
    countUnique: (f?: Formatter) => AggregatorFactory;
    listUnique: (s?: string) => AggregatorFactory;
    max: (f?: Formatter) => AggregatorFactory;
    min: (f?: Formatter) => AggregatorFactory;
    first: (f?: Formatter) => AggregatorFactory;
    last: (f?: Formatter) => AggregatorFactory;
    median: (f?: Formatter) => AggregatorFactory;
    average: (f?: Formatter) => AggregatorFactory;
    var: (ddof?: number, f?: Formatter) => AggregatorFactory;
    stdev: (ddof?: number, f?: Formatter) => AggregatorFactory;
};
export declare const aggregators: Record<string, AggregatorFactory>;
