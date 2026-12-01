import $ from "jquery";
import { describe, expect, it } from "vitest";
import "../src/pivot";
import { sortAs } from "../src/utils";

/*
 * Values come from the data, so any text can turn up as the name of a row, a column or a filter value,
 * including the names that every object already has (constructor, toString, ...).
 */

const names = ["constructor", "toString", "hasOwnProperty", "valueOf", "__proto__"];

const data = names.flatMap((name, i) => [
  { thing: name, kind: names[(i + 1) % names.length], n: 1 },
  { thing: name, kind: names[(i + 2) % names.length], n: 2 },
]);

describe("PivotData with values named like object properties", () => {
  const pd = new $.pivotUtilities.PivotData(data, {
    rows: ["thing"],
    cols: ["kind"],
    aggregator: $.pivotUtilities.aggregators.Sum(["n"]),
  });

  it("makes a row and a column of each value", () => {
    expect(pd.getRowKeys().map((k) => k[0])).toEqual([...names].sort());
    expect(pd.getColKeys().map((k) => k[0])).toEqual([...names].sort());
  });

  it("totals each row and column", () => {
    for (const name of names) {
      expect(pd.getAggregator([name], []).value()).toBe(3);
      expect(pd.getAggregator([], [name]).value()).toBe(3);
    }
    expect(pd.getAggregator([], []).value()).toBe(15);
  });

  it("finds a cell, and an empty cell is empty", () => {
    expect(pd.getAggregator(["constructor"], ["toString"]).value()).toBe(1);
    expect(pd.getAggregator(["constructor"], ["constructor"]).value()).toBeNull();
    expect(pd.getAggregator(["__proto__"], ["__proto__"]).value()).toBeNull();
  });

  it("does not put anything on Object.prototype", () => {
    expect(({} as Record<string, unknown>).constructor).toBe(Object);
    expect(Object.keys(Object.prototype)).toEqual([]);
  });

  it("renders a table with every value in it", () => {
    const table = $("<div>").pivot(data, { rows: ["thing"], cols: ["kind"] });
    const labels = table.find("th.pvtRowLabel").text();
    for (const name of names) expect(labels).toContain(name);
    expect(table.find("td.pvtGrandTotal").text()).toBe("10");
  });
});

describe("pivotUI with values named like object properties", () => {
  it("lists each value in the filter box, with its count", async () => {
    const el = $("<div>").appendTo(document.body);
    await new Promise<void>((resolve) => {
      el.pivotUI(data, { rows: ["thing"], onRefresh: () => resolve() });
    });
    const listed = el
      .find(".pvtFilterBox")
      .filter((_, box) => $(box).find("h4 span").first().text() === "thing")
      .find(".pvtCheckContainer label")
      .map((_, label) => $(label).text())
      .get();
    expect(listed.sort()).toEqual(names.map((name) => `${name}(2)`).sort());
    expect(el.find("td.pvtGrandTotal").text()).toBe("10");
  });

  it("leaves out the values that were unticked", async () => {
    const el = $("<div>").appendTo(document.body);
    await new Promise<void>((resolve) => {
      el.pivotUI(data, {
        rows: ["thing"],
        exclusions: { thing: ["constructor", "__proto__"] },
        onRefresh: () => resolve(),
      });
    });
    expect(el.find("td.pvtGrandTotal").text()).toBe("6");
    expect(el.find("th.pvtRowLabel").text()).not.toContain("constructor");
  });
});

describe("sortAs() with values named like object properties", () => {
  it("puts the listed values first, and sorts the rest by name", () => {
    const sorter = sortAs(["b", "a"]);
    expect(["constructor", "a", "toString", "b"].sort(sorter)).toEqual([
      "b",
      "a",
      "constructor",
      "toString",
    ]);
  });

  it("can be told to put such a value first", () => {
    const sorter = sortAs(["toString", "a"]);
    expect(["a", "constructor", "toString"].sort(sorter)).toEqual(["toString", "a", "constructor"]);
  });
});
