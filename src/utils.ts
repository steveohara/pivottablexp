import $ from "jquery";
import type { Formatter, Sorter, Sorters, Value } from "./types";

export function addSeparators(nStr: Value, thousandsSep: string, decimalSep: string): string {
  nStr += "";
  const x = nStr.split(".");
  let x1: string = x[0];
  const x2 = x.length > 1 ? decimalSep + x[1] : "";
  const rgx = /(\d+)(\d{3})/;
  while (rgx.test(x1)) {
    x1 = x1.replace(rgx, "$1" + thousandsSep + "$2");
  }
  return x1 + x2;
}

export interface NumberFormatOptions {
  digitsAfterDecimal?: number;
  scaler?: number;
  thousandsSep?: string;
  decimalSep?: string;
  prefix?: string;
  suffix?: string;
}

export function numberFormat(inputOpts?: NumberFormatOptions): Formatter {
  const defaults = {
    digitsAfterDecimal: 2,
    scaler: 1,
    thousandsSep: ",",
    decimalSep: ".",
    prefix: "",
    suffix: "",
  };
  const opts = $.extend({}, defaults, inputOpts);
  return (x: Value) => {
    if (isNaN(x) || !isFinite(x)) {
      return "";
    }
    const result = addSeparators(
      (opts.scaler * x).toFixed(opts.digitsAfterDecimal),
      opts.thousandsSep,
      opts.decimalSep,
    );
    return "" + opts.prefix + result + opts.suffix;
  };
}

// aggregator templates default to US number formatting but this is overrideable
export const usFmt = numberFormat();
export const usFmtInt = numberFormat({ digitsAfterDecimal: 0 });
export const usFmtPct = numberFormat({
  digitsAfterDecimal: 1,
  scaler: 100,
  suffix: "%",
});

const rx = /(\d+)|(\D+)/g;
const rd = /\d/;
const rz = /^0/;

export const naturalSort: Sorter = (as, bs) => {
  // nulls first
  if (bs != null && as == null) return -1;
  if (as != null && bs == null) return 1;

  // then raw NaNs
  if (typeof as === "number" && isNaN(as)) return -1;
  if (typeof bs === "number" && isNaN(bs)) return 1;

  // numbers and numbery strings group together
  const nas = +as;
  const nbs = +bs;
  if (nas < nbs) return -1;
  if (nas > nbs) return 1;

  // within that, true numbers before numbery strings
  if (typeof as === "number" && typeof bs !== "number") return -1;
  if (typeof bs === "number" && typeof as !== "number") return 1;
  if (typeof as === "number" && typeof bs === "number") return 0;

  // 'Infinity' is a textual number, so less than 'A'
  if (isNaN(nbs) && !isNaN(nas)) return -1;
  if (isNaN(nas) && !isNaN(nbs)) return 1;

  // finally, "smart" string sorting per http://stackoverflow.com/a/4373421/112871
  const a = String(as);
  const b = String(bs);
  if (a === b) return 0;
  if (!rd.test(a) || !rd.test(b)) return a > b ? 1 : -1;

  // special treatment for strings containing digits:
  // create digits vs non-digit chunks and iterate through
  const aChunks = a.match(rx) as string[];
  const bChunks = b.match(rx) as string[];
  while (aChunks.length && bChunks.length) {
    const a1 = aChunks.shift() as string;
    const b1 = bChunks.shift() as string;
    if (a1 !== b1) {
      if (rd.test(a1) && rd.test(b1)) {
        // both are digit chunks
        return Number(a1.replace(rz, ".0")) - Number(b1.replace(rz, ".0"));
      }
      return a1 > b1 ? 1 : -1;
    }
  }
  return aChunks.length - bChunks.length;
};

/** A sorter that puts the given values first, in the given order, and everything else after them */
export function sortAs(order: Value[]): Sorter {
  const mapping: Record<string, number> = {};
  const lowerMapping: Record<string, number> = {}; // sort lowercased keys similarly
  order.forEach((x, i) => {
    mapping[x] = i;
    if (typeof x === "string") lowerMapping[x.toLowerCase()] = i;
  });
  return (a, b) => {
    if (mapping[a] != null && mapping[b] != null) return mapping[a] - mapping[b];
    if (mapping[a] != null) return -1;
    if (mapping[b] != null) return 1;
    if (lowerMapping[a] != null && lowerMapping[b] != null)
      return lowerMapping[a] - lowerMapping[b];
    if (lowerMapping[a] != null) return -1;
    if (lowerMapping[b] != null) return 1;
    return naturalSort(a, b);
  };
}

/** The sorter configured for an attribute, naturalSort by default */
export function getSort(sorters: Sorters | undefined | null, attr: string): Sorter {
  if (sorters != null) {
    if (typeof sorters === "function") {
      const sort = sorters(attr);
      if (typeof sort === "function") return sort;
    } else if (sorters[attr] != null) {
      return sorters[attr];
    }
  }
  return naturalSort;
}

/** Whether the value is a number, or a string that holds one (jQuery's removed $.isNumeric) */
export function isNumeric(value: unknown): boolean {
  return (
    (typeof value === "number" || typeof value === "string") &&
    !isNaN(Number(value) - parseFloat(value as string))
  );
}
