import type { Aggregator, AggregatorFactory, Formatter, Key, PivotRecord, Value } from "./types";
import type { PivotData } from "./pivotdata";
import { getSort, naturalSort, usFmt, usFmtInt, usFmtPct } from "./utils";

/*
 * An aggregator template takes a few parameters (the formatter, ...) and returns an
 * AggregatorFactory. Given the attributes chosen by the user, that returns the function
 * that creates the aggregator of one cell of the table.
 */

const count =
  (formatter: Formatter = usFmtInt): AggregatorFactory =>
  () =>
  () => {
    let n = 0;
    return {
      push() {
        n++;
      },
      value: () => n,
      format: formatter,
    };
  };

const uniques =
  (fn: (uniq: Value[]) => Value, formatter: Formatter = usFmtInt): AggregatorFactory =>
  ([attr] = []) =>
  () => {
    // the list keeps the order the values came in, the set tells at once whether one has been seen
    const uniq: Value[] = [];
    const seen = new Set<Value>();
    return {
      push(record: PivotRecord) {
        const value = record[attr];
        if (seen.has(value)) return;
        seen.add(value);
        uniq.push(value);
      },
      value: () => fn(uniq),
      format: formatter,
      numInputs: attr != null ? 0 : 1,
    };
  };

const sum =
  (formatter: Formatter = usFmt): AggregatorFactory =>
  ([attr] = []) =>
  () => {
    let total = 0;
    return {
      push(record: PivotRecord) {
        if (!isNaN(parseFloat(record[attr]))) total += parseFloat(record[attr]);
      },
      value: () => total,
      format: formatter,
      numInputs: attr != null ? 0 : 1,
    };
  };

const extremes =
  (mode: "min" | "max" | "first" | "last", formatter: Formatter = usFmt): AggregatorFactory =>
  ([attr] = []) =>
  (data?: PivotData) => {
    let val: Value = null;
    const sorter = getSort(data?.sorters, attr);
    return {
      push(record: PivotRecord) {
        let x = record[attr];
        if (mode === "min" || mode === "max") {
          x = parseFloat(x);
          if (!isNaN(x)) val = Math[mode](x, val ?? x);
        }
        if (mode === "first" && sorter(x, val ?? x) <= 0) val = x;
        if (mode === "last" && sorter(x, val ?? x) >= 0) val = x;
      },
      value: () => val,
      format: (x: Value) => (isNaN(x) ? x : formatter(x)),
      numInputs: attr != null ? 0 : 1,
    };
  };

const quantile =
  (q: number, formatter: Formatter = usFmt): AggregatorFactory =>
  ([attr] = []) =>
  () => {
    const vals: number[] = [];
    let sorted = true; // false when values have arrived since they were last put in order
    return {
      push(record: PivotRecord) {
        const x = parseFloat(record[attr]);
        if (isNaN(x)) return;
        vals.push(x);
        sorted = false;
      },
      value() {
        if (vals.length === 0) return null;
        if (!sorted) {
          vals.sort((a, b) => a - b);
          sorted = true;
        }
        const i = (vals.length - 1) * q;
        return (vals[Math.floor(i)] + vals[Math.ceil(i)]) / 2.0;
      },
      format: formatter,
      numInputs: attr != null ? 0 : 1,
    };
  };

const runningStat =
  (
    mode: "mean" | "var" | "stdev" = "mean",
    ddof = 1,
    formatter: Formatter = usFmt,
  ): AggregatorFactory =>
  ([attr] = []) =>
  () => {
    let n = 0.0;
    let m = 0.0;
    let s = 0.0;
    return {
      push(record: PivotRecord) {
        const x = parseFloat(record[attr]);
        if (isNaN(x)) return;
        n += 1.0;
        if (n === 1.0) {
          m = x;
        } else {
          const mNew = m + (x - m) / n;
          s = s + (x - m) * (x - mNew);
          m = mNew;
        }
      },
      value() {
        if (mode === "mean") return n === 0 ? NaN : m;
        if (n <= ddof) return 0;
        return mode === "var" ? s / (n - ddof) : Math.sqrt(s / (n - ddof));
      },
      format: formatter,
      numInputs: attr != null ? 0 : 1,
    };
  };

/** Shared by the aggregators that need two attributes, a numerator and a denominator */
const ratioAccumulator = (num: string, denom: string) => {
  let sumNum = 0;
  let sumDenom = 0;
  return {
    push(record: PivotRecord) {
      if (!isNaN(parseFloat(record[num]))) sumNum += parseFloat(record[num]);
      if (!isNaN(parseFloat(record[denom]))) sumDenom += parseFloat(record[denom]);
    },
    get sumNum() {
      return sumNum;
    },
    get sumDenom() {
      return sumDenom;
    },
  };
};

const sumOverSum =
  (formatter: Formatter = usFmt): AggregatorFactory =>
  ([num, denom] = []) =>
  () => {
    const acc = ratioAccumulator(num, denom);
    return {
      push: acc.push,
      value: () => acc.sumNum / acc.sumDenom,
      format: formatter,
      numInputs: num != null && denom != null ? 0 : 2,
    };
  };

const sumOverSumBound80 =
  (upper = true, formatter: Formatter = usFmt): AggregatorFactory =>
  ([num, denom] = []) =>
  () => {
    const acc = ratioAccumulator(num, denom);
    return {
      push: acc.push,
      value() {
        const { sumNum, sumDenom } = acc;
        const sign = upper ? 1 : -1;
        return (
          (0.821187207574908 / sumDenom +
            sumNum / sumDenom +
            1.2815515655446004 *
              sign *
              Math.sqrt(
                0.410593603787454 / (sumDenom * sumDenom) +
                  (sumNum * (1 - sumNum / sumDenom)) / (sumDenom * sumDenom),
              )) /
          (1 + 1.642374415149816 / sumDenom)
        );
      },
      format: formatter,
      numInputs: num != null && denom != null ? 0 : 2,
    };
  };

const fractionOf =
  (
    wrapped: AggregatorFactory,
    type: "total" | "row" | "col" = "total",
    formatter: Formatter = usFmtPct,
  ): AggregatorFactory =>
  (...x) => {
    // set up once for all the cells, which each need their own aggregator
    const make = wrapped(...x);
    let numInputs: number | undefined;
    let numInputsKnown = false;
    return (data?: PivotData, rowKey?: Key, colKey?: Key) => {
      const inner = make(data, rowKey, colKey);
      if (!numInputsKnown) {
        // how many attributes the wrapped aggregator needs does not depend on the cell
        numInputs = make().numInputs;
        numInputsKnown = true;
      }
      return {
        inner,
        push: (record: PivotRecord) => inner.push(record),
        format: formatter,
        value() {
          const selector = (
            type === "total" ? [[], []] : type === "row" ? [rowKey, []] : [[], colKey]
          ) as [Key, Key];
          const denominator = (data as PivotData).getAggregator(...selector) as Aggregator;
          return inner.value() / (denominator.inner as Aggregator).value();
        },
        numInputs,
      };
    };
  };

/** Builders of aggregators: call one with its parameters to get an entry for the aggregators option */
export const aggregatorTemplates = {
  count,
  uniques,
  sum,
  extremes,
  quantile,
  runningStat,
  sumOverSum,
  sumOverSumBound80,
  fractionOf,
  countUnique: (f?: Formatter) => uniques((x) => x.length, f),
  listUnique: (s?: string) =>
    uniques(
      (x) => x.sort(naturalSort).join(s),
      (x) => x,
    ),
  max: (f?: Formatter) => extremes("max", f),
  min: (f?: Formatter) => extremes("min", f),
  first: (f?: Formatter) => extremes("first", f),
  last: (f?: Formatter) => extremes("last", f),
  median: (f?: Formatter) => quantile(0.5, f),
  average: (f?: Formatter) => runningStat("mean", 1, f),
  var: (ddof?: number, f?: Formatter) => runningStat("var", ddof, f),
  stdev: (ddof?: number, f?: Formatter) => runningStat("stdev", ddof, f),
};

const tpl = aggregatorTemplates;

// default aggregators & renderers use US naming and number formatting
export const aggregators: Record<string, AggregatorFactory> = {
  Count: tpl.count(usFmtInt),
  "Count Unique Values": tpl.countUnique(usFmtInt),
  "List Unique Values": tpl.listUnique(", "),
  Sum: tpl.sum(usFmt),
  "Integer Sum": tpl.sum(usFmtInt),
  Average: tpl.average(usFmt),
  Median: tpl.median(usFmt),
  "Sample Variance": tpl.var(1, usFmt),
  "Sample Standard Deviation": tpl.stdev(1, usFmt),
  Minimum: tpl.min(usFmt),
  Maximum: tpl.max(usFmt),
  First: tpl.first(usFmt),
  Last: tpl.last(usFmt),
  "Sum over Sum": tpl.sumOverSum(usFmt),
  "80% Upper Bound": tpl.sumOverSumBound80(true, usFmt),
  "80% Lower Bound": tpl.sumOverSumBound80(false, usFmt),
  "Sum as Fraction of Total": tpl.fractionOf(tpl.sum(), "total", usFmtPct),
  "Sum as Fraction of Rows": tpl.fractionOf(tpl.sum(), "row", usFmtPct),
  "Sum as Fraction of Columns": tpl.fractionOf(tpl.sum(), "col", usFmtPct),
  "Count as Fraction of Total": tpl.fractionOf(tpl.count(), "total", usFmtPct),
  "Count as Fraction of Rows": tpl.fractionOf(tpl.count(), "row", usFmtPct),
  "Count as Fraction of Columns": tpl.fractionOf(tpl.count(), "col", usFmtPct),
};
