import $ from "jquery";
import { describe, expect, it } from "vitest";
import "../src/pivot";
import { naturalSort } from "../src/utils";
import type { Aggregator, AggregatorInstanceFactory, Key, Order, Value } from "../src/types";

/*
 * naturalSort compares text that holds numbers chunk by chunk ("a2" before "a10"), and a
 * PivotData can put its rows and columns in the order of their totals.
 */

/**
 * The first implementation of naturalSort, kept here to show that the faster one gives the same answer for
 * every pair, not only the same order: the digit chunks give a difference, not just -1 or 1.
 */
const rx = /(\d+)|(\D+)/g;
const rd = /\d/;
const rz = /^0/;
function reference(as: Value, bs: Value): number {
  if (bs != null && as == null) return -1;
  if (as != null && bs == null) return 1;
  if (typeof as === "number" && isNaN(as)) return -1;
  if (typeof bs === "number" && isNaN(bs)) return 1;
  const nas = +as;
  const nbs = +bs;
  if (nas < nbs) return -1;
  if (nas > nbs) return 1;
  if (typeof as === "number" && typeof bs !== "number") return -1;
  if (typeof bs === "number" && typeof as !== "number") return 1;
  if (typeof as === "number" && typeof bs === "number") return 0;
  if (isNaN(nbs) && !isNaN(nas)) return -1;
  if (isNaN(nas) && !isNaN(nbs)) return 1;
  const a = String(as);
  const b = String(bs);
  if (a === b) return 0;
  if (!rd.test(a) || !rd.test(b)) return a > b ? 1 : -1;
  const aChunks = a.match(rx) as string[];
  const bChunks = b.match(rx) as string[];
  while (aChunks.length && bChunks.length) {
    const a1 = aChunks.shift() as string;
    const b1 = bChunks.shift() as string;
    if (a1 !== b1) {
      if (rd.test(a1) && rd.test(b1)) {
        return Number(a1.replace(rz, ".0")) - Number(b1.replace(rz, ".0"));
      }
      return a1 > b1 ? 1 : -1;
    }
  }
  return aChunks.length - bChunks.length;
}

describe("naturalSort() on text with numbers in it", () => {
  const sorted = (list: string[]) => list.slice().sort(naturalSort);

  it("puts a2 before a10, as a person would", () => {
    expect(sorted(["a10", "a2", "a1", "a20"])).toEqual(["a1", "a2", "a10", "a20"]);
  });

  it("compares dates written with numbers one part at a time", () => {
    expect(sorted(["2020-10-12", "2020-9-30", "2020-10-1", "2019-12-31"])).toEqual([
      "2019-12-31",
      "2020-9-30",
      "2020-10-1",
      "2020-10-12",
    ]);
  });

  it("puts the shorter of two texts that begin the same way first", () => {
    expect(sorted(["x1-2-3", "x1-2", "x1"])).toEqual(["x1", "x1-2", "x1-2-3"]);
  });

  it("sorts a number with a leading zero as a fraction, as it always has", () => {
    expect(sorted(["a1", "a01", "a001"])).toEqual(["a001", "a01", "a1"]);
  });

  it("is not thrown by numbers too long to be exact", () => {
    expect(sorted(["id99999999999999999999b", "id99999999999999999998b", "id9b"])).toEqual([
      "id9b",
      // these two are the same number to a computer, so they stay as they were
      "id99999999999999999999b",
      "id99999999999999999998b",
    ]);
  });

  it("gives the same answer as the first implementation, for every pair tried", () => {
    // a fixed sequence, so that a failure can be repeated
    let seed = 7;
    const next = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    const parts = ["0", "1", "2", "7", "00", "007", "10", "123", "99999999999999999999", "a", "b"];
    parts.push("B", " ", "-", ".", "x1", "é", "\n", "Customer ", "ID", "e", "1e2", "Infinity");
    parts.push("NaN", "", "0.5", "٣");
    const make = () => {
      let text = "";
      for (let i = 1 + Math.floor(next() * 5); i > 0; i--) {
        text += parts[Math.floor(next() * parts.length)];
      }
      return text;
    };
    const different: string[] = [];
    for (let i = 0; i < 20000; i++) {
      const a = make();
      const b = make();
      if (!Object.is(naturalSort(a, b), reference(a, b))) different.push(JSON.stringify([a, b]));
    }
    expect(different).toEqual([]);
  });

  it("gives the same answer as the first implementation for numbers, null and NaN", () => {
    const values = [null, undefined, NaN, -1, 0, 3, "3", "-1", "", " ", "03", 1e21, Infinity];
    for (const a of values) {
      for (const b of values) expect(naturalSort(a, b)).toBe(reference(a, b));
    }
  });
});

describe("PivotData ordered by the value of the totals", () => {
  /** Counts a record for each push, and notes how often the total of a row or a column is asked for */
  function counting() {
    const asked = { rows: 0, cols: 0 };
    const aggregator: AggregatorInstanceFactory = (_data, rowKey?: Key, colKey?: Key) => {
      let n = 0;
      const agg: Aggregator = {
        push: () => void n++,
        value() {
          if (colKey?.length === 0 && rowKey?.length) asked.rows++;
          if (rowKey?.length === 0 && colKey?.length) asked.cols++;
          return n;
        },
        format: (x: Value) => String(x),
      };
      return agg;
    };
    return { asked, aggregator };
  }

  // totals: rows b 1, c 2, a 3 and d 4; columns y 1 (from b) and x 9
  const data = [
    ...["a", "a", "a"].map((r) => ({ r, c: "x" })),
    ...["d", "d", "d", "d"].map((r) => ({ r, c: "x" })),
    ...["c", "c"].map((r) => ({ r, c: "x" })),
    { r: "b", c: "y" },
  ];

  const keys = (order: Order, which: "rows" | "cols") => {
    const pd = new $.pivotUtilities.PivotData(data, {
      rows: ["r"],
      cols: ["c"],
      rowOrder: which === "rows" ? order : "key_a_to_z",
      colOrder: which === "cols" ? order : "key_a_to_z",
    });
    return (which === "rows" ? pd.getRowKeys() : pd.getColKeys()).map((k) => k[0]);
  };

  it("puts the rows with the smallest totals first", () => {
    expect(keys("value_a_to_z", "rows")).toEqual(["b", "c", "a", "d"]);
  });

  it("puts the rows with the largest totals first", () => {
    expect(keys("value_z_to_a", "rows")).toEqual(["d", "a", "c", "b"]);
  });

  it("orders the columns by their totals in the same way", () => {
    expect(keys("value_a_to_z", "cols")).toEqual(["y", "x"]);
    expect(keys("value_z_to_a", "cols")).toEqual(["x", "y"]);
  });

  it("leaves rows and columns in key order when asked to", () => {
    expect(keys("key_a_to_z", "rows")).toEqual(["a", "b", "c", "d"]);
  });

  it("keeps rows with equal totals in the order they came in", () => {
    const tied = ["q", "p", "r", "o"].map((r) => ({ r, c: "x" }));
    const pd = new $.pivotUtilities.PivotData(tied, {
      rows: ["r"],
      cols: ["c"],
      rowOrder: "value_a_to_z",
    });
    expect(pd.getRowKeys().map((k) => k[0])).toEqual(["q", "p", "r", "o"]);
  });

  it("asks for the total of each row and column once, not for every comparison", () => {
    // every comparison of two rows used to look up both of their totals again
    const many = Array.from({ length: 300 }, (_, i) => ({
      r: "r" + ((i * 7) % 300),
      c: "c" + (i % 5),
    }));
    const { asked, aggregator } = counting();
    const pd = new $.pivotUtilities.PivotData(many, {
      rows: ["r"],
      cols: ["c"],
      aggregator,
      rowOrder: "value_a_to_z",
      colOrder: "value_z_to_a",
    });
    pd.getRowKeys();
    expect(asked.rows).toBe(300);
    expect(asked.cols).toBe(5);
  });
});
