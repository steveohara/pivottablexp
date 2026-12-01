import $ from "jquery";
import { describe, expect, it } from "vitest";
import "../src/pivot";
import type { PivotUIOptions } from "../src/types";

/*
 * A derived attribute is worked out once for each record, when pivotUI first reads the data. The
 * table is then redrawn from those records every time a control changes, and must not work them out again.
 */

/** Renders the UI, then lets the test change a control, and waits for the table each time */
function ui(data: object[], opts: PivotUIOptions) {
  let onNext = () => {};
  const el = $("<div>").appendTo(document.body);
  const next = (act: () => void) =>
    new Promise<void>((resolve) => {
      onNext = resolve;
      act();
    });
  const start = next(() => el.pivotUI(data, { ...opts, onRefresh: () => onNext() }));
  return { el, start, next };
}

const grandTotal = (el: JQuery) => el.find("td.pvtGrandTotal").text();

describe("derived attributes in pivotUI", () => {
  const records = (n: number) => Array.from({ length: n }, (_, i) => ({ region: "N", n: i }));

  it("are worked out once for each record, however often the table is redrawn", async () => {
    let calls = 0;
    const { el, start, next } = ui(records(50), {
      rows: ["region"],
      derivedAttributes: { twice: (r) => (calls++, r.n * 2) },
    });
    await start;
    const afterLoad = calls;
    expect(afterLoad).toBe(50);

    await next(() => el.find(".pvtAggregator").val("Count Unique Values").trigger("change"));
    await next(() => el.find(".pvtAggregator").val("Count").trigger("change"));
    expect(calls).toBe(afterLoad);
  });

  it("are not worked out again for the probe that the Totals filter makes", async () => {
    let calls = 0;
    const { start } = ui(records(50), {
      rows: ["region"],
      rowTotalsExpression: "> 0",
      derivedAttributes: { twice: (r) => (calls++, r.n * 2) },
    });
    await start;
    expect(calls).toBe(50);
  });

  it("keep a value that replaces an attribute the same, however often the table is redrawn", async () => {
    // a deriver that is not idempotent, so working it out again would double the sums
    const data = [
      { k: "a", x: 1 },
      { k: "a", x: 2 },
    ];
    const { el, start, next } = ui(data, {
      rows: ["k"],
      aggregatorName: "Sum",
      vals: ["x"],
      derivedAttributes: { x: (r) => r.x * 2 },
    });
    await start;
    expect(grandTotal(el)).toBe("6.00");

    await next(() => el.find(".pvtAggregator").val("Maximum").trigger("change"));
    await next(() => el.find(".pvtAggregator").val("Sum").trigger("change"));
    expect(grandTotal(el)).toBe("6.00");
  });

  it("still apply to a table drawn by $.fn.pivot", () => {
    const table = $("<div>").pivot(records(3), {
      rows: ["twice"],
      derivedAttributes: { twice: (r) => r.n * 2 },
    });
    expect(table.find("th.pvtRowLabel").text()).toBe("024");
  });
});
