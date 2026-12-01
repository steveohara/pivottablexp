import $ from "jquery";
import { describe, expect, it } from "vitest";
import "../src/pivot";
import type { Aggregator, AggregatorFactory, PivotRecord } from "../src/types";

const { aggregators, aggregatorTemplates: tpl } = $.pivotUtilities;

/** Feeds the records to a new aggregator and returns it */
function fed(factory: AggregatorFactory, records: PivotRecord[]): Aggregator {
  const aggregator = factory(["x"])();
  for (const record of records) aggregator.push(record);
  return aggregator;
}
const xs = (...values: unknown[]) => values.map((x) => ({ x }));

describe("the unique value aggregators", () => {
  it("count each value once", () => {
    expect(fed(tpl.countUnique(), xs("a", "b", "a", "c", "b")).value()).toBe(3);
  });

  it("keep 1 and '1' apart, as they are different values", () => {
    expect(fed(tpl.countUnique(), xs(1, "1", 1, "1")).value()).toBe(2);
  });

  it("count NaN once, and a missing value once", () => {
    expect(fed(tpl.countUnique(), xs(NaN, NaN, undefined, undefined, null, null)).value()).toBe(3);
  });

  it("have nothing to count when no record arrived", () => {
    expect(fed(tpl.countUnique(), []).value()).toBe(0);
    expect(fed(tpl.listUnique(), []).value()).toBe("");
  });

  it("list the values in order, joined by the separator", () => {
    expect(fed(tpl.listUnique(" | "), xs("b", "a", "b", "c", "a")).value()).toBe("a | b | c");
  });

  it("go on counting after the value was asked for", () => {
    // listing sorts the values it holds, which must not make it forget which ones it has seen
    const aggregator = fed(tpl.listUnique(","), xs("b", "a"));
    expect(aggregator.value()).toBe("a,b");
    aggregator.push({ x: "a" });
    aggregator.push({ x: "c" });
    expect(aggregator.value()).toBe("a,b,c");
  });

  it("take no longer to count a great many values than to count a few", () => {
    // looking each value up in a list instead of a set takes about 4 seconds for this many
    const records = Array.from({ length: 50000 }, (_, i) => ({ x: "id" + i }));
    const started = performance.now();
    const aggregator = fed(tpl.countUnique(), records);
    expect(aggregator.value()).toBe(50000);
    expect(performance.now() - started).toBeLessThan(1000);
  }, 30000);
});

describe("the fraction aggregators", () => {
  /*
   *              blue  red | gender total
   *   female:      30   10 | 40
   *   male:        20   40 | 60
   *   colour total: 50   50 | 100
   */
  const data = [
    { gender: "female", colour: "blue", n: 30 },
    { gender: "female", colour: "red", n: 10 },
    { gender: "male", colour: "blue", n: 20 },
    { gender: "male", colour: "red", n: 40 },
  ];

  const shown = (name: string, vals: string[]) =>
    $("<div>")
      .pivot(data, { rows: ["gender"], cols: ["colour"], aggregator: aggregators[name](vals) })
      .find("td.pvtVal, td.pvtTotal, td.pvtGrandTotal")
      .map((_, td) => $(td).text())
      .get();

  it("Sum as Fraction of Total divides by the sum of everything", () => {
    // cells in order: female blue, female red, female total, male blue, male red, male total, then the
    // totals of the columns, and the grand total
    expect(shown("Sum as Fraction of Total", ["n"])).toEqual([
      "30.0%",
      "10.0%",
      "40.0%",
      "20.0%",
      "40.0%",
      "60.0%",
      "50.0%",
      "50.0%",
      "100.0%",
    ]);
  });

  it("Sum as Fraction of Rows divides by the total of the row", () => {
    expect(shown("Sum as Fraction of Rows", ["n"])).toEqual([
      "75.0%",
      "25.0%",
      "100.0%",
      "33.3%",
      "66.7%",
      "100.0%",
      "50.0%",
      "50.0%",
      "100.0%",
    ]);
  });

  it("Sum as Fraction of Columns divides by the total of the column", () => {
    expect(shown("Sum as Fraction of Columns", ["n"])).toEqual([
      "60.0%",
      "20.0%",
      "40.0%",
      "40.0%",
      "80.0%",
      "60.0%",
      "100.0%",
      "100.0%",
      "100.0%",
    ]);
  });

  it("Count as Fraction of Total counts the records", () => {
    expect(shown("Count as Fraction of Total", [])).toEqual([
      "25.0%",
      "25.0%",
      "50.0%",
      "25.0%",
      "25.0%",
      "50.0%",
      "50.0%",
      "50.0%",
      "100.0%",
    ]);
  });

  it("say how many attributes they need, as the aggregator they wrap does", () => {
    expect(aggregators["Sum as Fraction of Total"]([])().numInputs).toBe(1);
    expect(aggregators["Sum as Fraction of Rows"](["n"])().numInputs).toBe(0);
    expect(aggregators["Count as Fraction of Columns"]([])().numInputs).toBeUndefined();
  });

  it("offer the aggregator they wrap as inner", () => {
    const aggregator = aggregators["Sum as Fraction of Total"](["n"])();
    aggregator.push({ n: 4 });
    aggregator.push({ n: 6 });
    expect(aggregator.inner?.value()).toBe(10);
  });

  it("set up the aggregator they wrap once, not again for every cell", () => {
    let factories = 0;
    let instances = 0;
    const wrapped: AggregatorFactory = (...args) => {
      factories++;
      return tpl.count()(...args);
    };
    const counting: AggregatorFactory = (...args) => {
      const make = wrapped(...args);
      return (...rest) => {
        instances++;
        return make(...rest);
      };
    };
    const make = tpl.fractionOf(counting)(["n"]);
    for (let i = 0; i < 100; i++) make();
    // one wrapped aggregator for each cell, and one more to ask how many attributes it needs
    expect(instances).toBe(101);
    expect(factories).toBe(1);
  });
});

describe("the quantile aggregators", () => {
  it("find the median of an odd and an even number of values", () => {
    expect(fed(tpl.median(), xs(5, 1, 3)).value()).toBe(3);
    expect(fed(tpl.median(), xs(4, 1, 3, 2)).value()).toBe(2.5);
  });

  it("skip what is not a number, and have no value when nothing is left", () => {
    expect(fed(tpl.median(), xs("a", 4, null, 2)).value()).toBe(3);
    expect(fed(tpl.median(), xs("a", undefined)).value()).toBeNull();
  });

  it("give the same answer when asked again", () => {
    const aggregator = fed(tpl.median(), xs(9, 1, 5));
    expect([aggregator.value(), aggregator.value(), aggregator.value()]).toEqual([5, 5, 5]);
  });

  it("take values that arrive after the answer was asked for into account", () => {
    const aggregator = fed(tpl.median(), xs(9, 1, 5));
    expect(aggregator.value()).toBe(5);
    aggregator.push({ x: 0 });
    aggregator.push({ x: 100 });
    // 0 1 5 9 100
    expect(aggregator.value()).toBe(5);
    aggregator.push({ x: 200 });
    // 0 1 5 9 100 200
    expect(aggregator.value()).toBe(7);
  });

  it("put the values in order once, however often the answer is asked for", () => {
    const values = Array.from({ length: 1001 }, (_, i) => ({ x: (i * 37) % 1001 }));
    const aggregator = fed(tpl.median(), values);
    const original = Array.prototype.sort;
    let sorts = 0;
    // the list of numbers is the only one of this length
    Array.prototype.sort = function (
      this: unknown[],
      ...args: [((a: never, b: never) => number)?]
    ) {
      if (this.length === 1001) sorts++;
      return original.apply(this, args as Parameters<typeof original>);
    } as typeof original;
    try {
      for (let i = 0; i < 50; i++) expect(aggregator.value()).toBe(500);
    } finally {
      Array.prototype.sort = original;
    }
    expect(sorts).toBe(1);
  });
});
