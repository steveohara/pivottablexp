import $ from "jquery";
import { afterEach, describe, expect, it, vi } from "vitest";
import "../src/pivot";
import type { PivotUIOptions } from "../src/types";

/*
 * The values that were unticked in a filter box are left out of the table.
 */

const records = Array.from({ length: 2000 }, (_, i) => ({ n: i % 400, group: "g" + (i % 2) }));

afterEach(() => vi.restoreAllMocks());

/** Renders the UI and waits for its table */
function render(opts: PivotUIOptions) {
  const el = $("<div>").appendTo(document.body);
  return new Promise<JQuery>((resolve) => {
    el.pivotUI(records, { ...opts, onRefresh: () => resolve(el) });
  });
}

const grandTotal = (el: JQuery) => el.find("td.pvtGrandTotal").text();
const strings = (from: number, to: number) =>
  Array.from({ length: to - from }, (_, i) => String(from + i));

describe("excluded values", () => {
  it("are left out of the table", async () => {
    // each of the 400 values of n occurs 5 times; 390 are unticked, which leaves 10 of them
    const el = await render({ exclusions: { n: strings(0, 390) } });
    expect(grandTotal(el)).toBe("50");
  });

  it("are left out of every table that is drawn afterwards", async () => {
    const el = await render({ rows: ["group"], exclusions: { n: strings(0, 390) } });
    expect(el.find("th.pvtRowLabel").text()).toBe("g0g1");
    expect(grandTotal(el)).toBe("50");
  });

  it("leave a value that merely resembles one alone", async () => {
    // "1" is excluded, and 10, 11, 100 and 1 are not the same value
    const el = await render({ exclusions: { n: ["1"] } });
    expect(grandTotal(el)).toBe("1,995");
  });

  it("work with the values of more than one attribute", async () => {
    const el = await render({ exclusions: { n: strings(0, 399), group: ["g1"] } });
    // only n = 399 remains, which is odd and so in g1, which is excluded as well
    expect(grandTotal(el)).toBe("0");
  });

  it("are ignored for an attribute that has a filter expression, which decides on its own", async () => {
    const el = await render({
      exclusions: { n: strings(0, 399) },
      expressions: { n: ">= 398" },
    });
    // 398 and 399 are in the table, though only 399 is still ticked
    expect(grandTotal(el)).toBe("10");
  });

  it("are not looked up in a long list, for every record or for every value in the filter box", async () => {
    // the list of 390 values would be searched about 2000 times for the records, and 400 times for the box.
    // Only the searches of long lists are counted: the page and the test tools make plenty of short ones.
    const original = Array.prototype.includes;
    let longSearches = 0;
    vi.spyOn(Array.prototype, "includes").mockImplementation(function (
      this: unknown[],
      ...args: [unknown, number?]
    ) {
      if (this.length > 50) longSearches++;
      return original.apply(this, args);
    });
    await render({ exclusions: { n: strings(0, 390) } });
    expect(longSearches).toBe(0);
  });

  it("are unticked in the filter box, and the others ticked", async () => {
    const el = await render({ exclusions: { n: strings(0, 390) } });
    const box = el
      .find(".pvtFilterBox")
      .filter((_, b) => $(b).find("h4 span").first().text() === "n");
    expect(box.find("input.pvtFilter:checked").length).toBe(10);
    expect(box.find("input.pvtFilter:not(:checked)").length).toBe(390);
  });

  it("are the only ones ticked, when the values to include are given instead", async () => {
    const el = await render({ inclusions: { n: ["5", "6"] } });
    const box = el
      .find(".pvtFilterBox")
      .filter((_, b) => $(b).find("h4 span").first().text() === "n");
    expect(box.find("input.pvtFilter:checked").length).toBe(2);
  });
});
