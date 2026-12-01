import $ from "jquery";
import type { Formatter, Sorter, Sorters, Value } from "./types";

/**
 * An empty object for looking things up by text that comes from the data. It has no prototype, so a value
 * called "constructor" or "toString" is not mistaken for one of the properties that every object has.
 */
export function dictionary<T>(): Record<string, T> {
  return Object.create(null) as Record<string, T>;
}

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

const rd = /\d/;
const rz = /^0/;

const isDigit = (code: number) => code >= 48 && code <= 57;

/** Where the run of digits, or the run of other characters, that begins at i ends */
function chunkEnd(text: string, i: number): number {
  const digits = isDigit(text.charCodeAt(i));
  let end = i + 1;
  while (end < text.length && isDigit(text.charCodeAt(end)) === digits) end++;
  return end;
}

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

  // special treatment for strings containing digits: compare them chunk by chunk, a chunk being a run of
  // digits or a run of anything else. The text is walked in place, as this is called for every comparison
  // of a sort, and cutting it into arrays of pieces each time is what used to make it slow.
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    const iEnd = chunkEnd(a, i);
    const jEnd = chunkEnd(b, j);
    if (iEnd - i === jEnd - j) {
      let same = true;
      for (let k = 0; same && k < iEnd - i; k++) same = a.charCodeAt(i + k) === b.charCodeAt(j + k);
      if (same) {
        i = iEnd;
        j = jEnd;
        continue;
      }
    }
    const a1 = a.slice(i, iEnd);
    const b1 = b.slice(j, jEnd);
    if (isDigit(a1.charCodeAt(0)) && isDigit(b1.charCodeAt(0))) {
      // both are digit chunks
      return Number(a1.replace(rz, ".0")) - Number(b1.replace(rz, ".0"));
    }
    return a1 > b1 ? 1 : -1;
  }
  // one of them has run out of chunks: the one with more left comes later
  let aLeft = 0;
  while (i < a.length) {
    i = chunkEnd(a, i);
    aLeft++;
  }
  let bLeft = 0;
  while (j < b.length) {
    j = chunkEnd(b, j);
    bLeft++;
  }
  return aLeft - bLeft;
};

/** A sorter that puts the given values first, in the given order, and everything else after them */
export function sortAs(order: Value[]): Sorter {
  const mapping = dictionary<number>();
  const lowerMapping = dictionary<number>(); // sort lowercased keys similarly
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
