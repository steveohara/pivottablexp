import $ from "jquery";
import { aggregatorTemplates } from "./aggregators";
import type {
  Aggregator,
  AggregatorInstanceFactory,
  DerivedAttributes,
  Key,
  Order,
  PivotDataOptions,
  PivotInput,
  PivotRecord,
  RecordCallback,
  Sorter,
  Sorters,
  Value,
} from "./types";
import { dictionary, getSort, naturalSort } from "./utils";

const KEY_SEPARATOR = String.fromCharCode(0);

const isJQuery = (x: unknown): x is JQuery =>
  x instanceof ($ as unknown as new (...args: never[]) => object);

/** The text a row or column key is stored under (the keys of rowTotals and colTotals) */
export const flatten = (key: Key): string => key.join(KEY_SEPARATOR);

/**
 * Data Model class: accumulates the records into a tree of aggregators,
 * indexed by the (flattened) row and column keys
 */
export class PivotData {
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
  // looked up by text from the data, so they have no prototype (see dictionary)
  tree: Record<string, Record<string, Aggregator>> = dictionary();
  rowKeys: Key[] = [];
  colKeys: Key[] = [];
  rowTotals: Record<string, Aggregator> = dictionary();
  colTotals: Record<string, Aggregator> = dictionary();
  allTotal: Aggregator;
  sorted = false;

  constructor(input: PivotInput, opts: PivotDataOptions = {}) {
    this.input = input;
    this.aggregator = opts.aggregator ?? aggregatorTemplates.count()();
    this.aggregatorName = opts.aggregatorName ?? "Count";
    this.colAttrs = opts.cols ?? [];
    this.rowAttrs = opts.rows ?? [];
    this.valAttrs = opts.vals ?? [];
    this.sorters = opts.sorters ?? {};
    this.rowOrder = opts.rowOrder ?? "key_a_to_z";
    this.colOrder = opts.colOrder ?? "key_a_to_z";
    this.derivedAttributes = opts.derivedAttributes ?? {};
    this.filter = opts.filter ?? (() => true);
    this.allTotal = this.aggregator(this, [], []);

    // iterate through input, accumulating data for cells
    PivotData.forEachRecord(this.input, this.derivedAttributes, (record) => {
      if (this.filter(record)) this.processRecord(record);
    });
  }

  /** Calls f with every record of the input: arrays, functions or jQuery selections of tables */
  static forEachRecord(
    input: PivotInput,
    derivedAttributes: DerivedAttributes | undefined,
    f: RecordCallback,
  ): void {
    let addRecord = f;
    if (derivedAttributes && !$.isEmptyObject(derivedAttributes)) {
      addRecord = (record) => {
        for (const k in derivedAttributes) {
          record[k] = derivedAttributes[k](record) ?? record[k];
        }
        f(record);
      };
    }

    if (typeof input === "function") {
      // if it's a function, have it call us back
      input(addRecord);
    } else if (Array.isArray(input)) {
      if (Array.isArray(input[0])) {
        // array of arrays: the first one has the attribute names
        const [header, ...rows] = input as Value[][];
        for (const compactRecord of rows) {
          const record: PivotRecord = {};
          header.forEach((attr: string, j: number) => {
            record[attr] = compactRecord[j];
          });
          addRecord(record);
        }
      } else {
        // array of objects
        for (const record of input as PivotRecord[]) addRecord(record);
      }
    } else if (isJQuery(input)) {
      // an HTML table
      const tblCols: string[] = [];
      $("thead > tr > th", input).each(function () {
        tblCols.push($(this).text());
      });
      $("tbody > tr", input).each(function () {
        const record: PivotRecord = {};
        $("td", this).each(function (j) {
          record[tblCols[j]] = $(this).text();
        });
        addRecord(record);
      });
    } else {
      throw new Error("unknown input format");
    }
  }

  forEachMatchingRecord(criteria: Record<string, Value>, callback: RecordCallback): void {
    PivotData.forEachRecord(this.input, this.derivedAttributes, (record) => {
      if (!this.filter(record)) return;
      for (const k in criteria) {
        if (criteria[k] !== (record[k] ?? "null")) return;
      }
      callback(record);
    });
  }

  arrSort = (attrs: string[]): Sorter => {
    const sorters = attrs.map((a) => getSort(this.sorters, a));
    return (a, b) => {
      for (let i = 0; i < sorters.length; i++) {
        const comparison = sorters[i](a[i], b[i]);
        if (comparison !== 0) return comparison;
      }
      return 0;
    };
  };

  sortKeys = (): void => {
    if (this.sorted) return;
    this.sorted = true;
    // the total of each key is worked out once, not again for every comparison it takes part in
    const byTotal = (keys: Key[], totalOf: (key: Key) => Value, direction: 1 | -1) => {
      const totals = new Map<Key, Value>();
      for (const key of keys) totals.set(key, totalOf(key));
      keys.sort((a, b) => direction * naturalSort(totals.get(a), totals.get(b)));
    };
    const rowTotal = (key: Key) => this.getAggregator(key, []).value();
    const colTotal = (key: Key) => this.getAggregator([], key).value();
    switch (this.rowOrder) {
      case "value_a_to_z":
        byTotal(this.rowKeys, rowTotal, 1);
        break;
      case "value_z_to_a":
        byTotal(this.rowKeys, rowTotal, -1);
        break;
      default:
        this.rowKeys.sort(this.arrSort(this.rowAttrs));
    }
    switch (this.colOrder) {
      case "value_a_to_z":
        byTotal(this.colKeys, colTotal, 1);
        break;
      case "value_z_to_a":
        byTotal(this.colKeys, colTotal, -1);
        break;
      default:
        this.colKeys.sort(this.arrSort(this.colAttrs));
    }
  };

  getColKeys = (): Key[] => {
    this.sortKeys();
    return this.colKeys;
  };

  getRowKeys = (): Key[] => {
    this.sortKeys();
    return this.rowKeys;
  };

  /** This code is called in a tight loop */
  processRecord(record: PivotRecord): void {
    const colKey: Key = this.colAttrs.map((x) => record[x] ?? "null");
    const rowKey: Key = this.rowAttrs.map((x) => record[x] ?? "null");
    const flatRowKey = flatten(rowKey);
    const flatColKey = flatten(colKey);

    this.allTotal.push(record);

    if (rowKey.length !== 0) {
      if (!this.rowTotals[flatRowKey]) {
        this.rowKeys.push(rowKey);
        this.rowTotals[flatRowKey] = this.aggregator(this, rowKey, []);
      }
      this.rowTotals[flatRowKey].push(record);
    }

    if (colKey.length !== 0) {
      if (!this.colTotals[flatColKey]) {
        this.colKeys.push(colKey);
        this.colTotals[flatColKey] = this.aggregator(this, [], colKey);
      }
      this.colTotals[flatColKey].push(record);
    }

    if (colKey.length !== 0 && rowKey.length !== 0) {
      if (!this.tree[flatRowKey]) this.tree[flatRowKey] = dictionary();
      if (!this.tree[flatRowKey][flatColKey]) {
        this.tree[flatRowKey][flatColKey] = this.aggregator(this, rowKey, colKey);
      }
      this.tree[flatRowKey][flatColKey].push(record);
    }
  }

  /** The aggregator of a cell; empty keys select the totals */
  getAggregator = (rowKey: Key, colKey: Key): Aggregator => {
    const flatRowKey = flatten(rowKey);
    const flatColKey = flatten(colKey);
    let agg: Aggregator | undefined;
    if (rowKey.length === 0 && colKey.length === 0) {
      agg = this.allTotal;
    } else if (rowKey.length === 0) {
      agg = this.colTotals[flatColKey];
    } else if (colKey.length === 0) {
      agg = this.rowTotals[flatRowKey];
    } else {
      agg = this.tree[flatRowKey]?.[flatColKey];
    }
    return agg ?? { push: () => undefined, value: () => null, format: () => "" };
  };
}
