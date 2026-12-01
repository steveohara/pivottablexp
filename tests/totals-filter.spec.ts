import $ from "jquery";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/pivot";
import "../src/locales/fr";
import type { PivotUIOptions } from "../src/types";

/*
 * The filter on the Totals column: an expression typed in the box beside the aggregator that leaves
 * out the rows whose total does not pass it.
 *
 * The data, worked out by hand. Count per region: N 6, S 3, E 2, W 1 (12 in all).
 * Sum of "sales" per region: N 60, S 90, E 5, W 100 (255 in all).
 * By quarter (Q1 Q2): N has 4 + 2, S has 1 + 2, E has 2 + 0, W has 0 + 1.
 */
const data = [
  ...[1, 1, 1, 1].map(() => ({ region: "N", quarter: "Q1", sales: 10 })),
  ...[1, 1].map(() => ({ region: "N", quarter: "Q2", sales: 10 })),
  { region: "S", quarter: "Q1", sales: 30 },
  { region: "S", quarter: "Q2", sales: 30 },
  { region: "S", quarter: "Q2", sales: 30 },
  { region: "E", quarter: "Q1", sales: 2 },
  { region: "E", quarter: "Q1", sales: 3 },
  { region: "W", quarter: "Q2", sales: 100 },
];

let container: JQuery;

/** Renders, and waits for the table, which is drawn a moment after pivotUI returns */
function render(opts: PivotUIOptions = {}, locale?: string) {
  container = $("<div>").appendTo(document.body);
  const refreshes: PivotUIOptions[] = [];
  return new Promise<PivotUIOptions[]>((resolve) => {
    container.pivotUI(
      data,
      { rows: ["region"], ...opts, onRefresh: (c) => (refreshes.push(c), resolve(refreshes)) },
      false,
      locale,
    );
  });
}

const box = () => container.find("input.pvtRowTotalsExpression");
const error = () => container.find(".pvtRowTotalsError");
const rows = () =>
  container
    .find("th.pvtRowLabel")
    .map((_, el) => $(el).text())
    .get();
/** The Totals of the table: the grand total, the totals of the columns, and of each row */
const grandTotal = () => container.find("td.pvtGrandTotal").text();
const colTotals = () =>
  container
    .find("tr:has(th.pvtTotalLabel) td.pvtTotal.colTotal")
    .map((_, el) => $(el).text())
    .get();
const rowTotal = (region: string) =>
  container
    .find("th.pvtRowLabel")
    .filter((_, el) => $(el).text() === region)
    .closest("tr")
    .find("td.pvtTotal.rowTotal")
    .text();

/** Types into the box, and waits for the refresh that follows */
async function apply(text: string, refreshes: PivotUIOptions[], how: "enter" | "blur" = "enter") {
  const before = refreshes.length;
  box().val(text).trigger("input");
  if (how === "enter") {
    box()[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
  } else {
    box().trigger("change");
  }
  await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(before));
}

beforeEach(() => localStorage.clear());
afterEach(async () => {
  await new Promise((resolve) => setTimeout(resolve, 30)); // let a refresh in progress finish
  container.remove();
});

describe("the Totals column filter: the box", () => {
  it("is beside the aggregator, labelled like the table's own Totals header, and starts empty", async () => {
    await render();
    expect(box()).toHaveLength(1);
    expect(box().val()).toBe("");
    expect(container.find(".pvtRowTotalsLabel").text()).toBe("Totals");
    expect(box().closest("td").hasClass("pvtVals")).toBe(true);
    expect(box().attr("title")).toBe("Show only the rows whose total passes the expression");
    expect(box().attr("aria-label")).toBe(box().attr("title"));
    expect(box().attr("placeholder")).toBe("e.g. >= 30 and < 50");
    expect(error().attr("role")).toBe("alert");
    expect(error().text()).toBe("");
  });

  it("is translated, with the same label as the Totals header of that language", async () => {
    await render({}, "fr");
    expect(container.find(".pvtRowTotalsLabel").text()).toBe("Totaux");
    expect(container.find("th.pvtTotalLabel").first().text()).toBe("Totaux");
    expect(box().attr("title")).toBe(
      "Afficher uniquement les lignes dont le total respecte l'expression",
    );
  });

  it("stays before nothing: the dropdowns of the aggregator come first", async () => {
    await render({ aggregatorName: "Sum", vals: ["sales"] });
    const cell = container.find("td.pvtVals");
    const order = cell
      .children()
      .map((_, el) => el.className || el.tagName.toLowerCase())
      .get();
    expect(order.indexOf("pvtAttrDropdown")).toBeGreaterThan(-1);
    expect(order.indexOf("pvtAttrDropdown")).toBeLessThan(order.indexOf("pvtRowTotalsBox"));
    expect(order[order.length - 1]).toBe("pvtRowTotalsBox");
  });
});

describe("the Totals column filter: what it does", () => {
  it("shows every row until there is an expression", async () => {
    await render();
    expect(rows()).toEqual(["E", "N", "S", "W"]);
    expect(grandTotal()).toBe("12");
  });

  it("leaves out the rows whose total fails, and totals what is left", async () => {
    const refreshes = await render();
    await apply(">= 3", refreshes);
    expect(rows()).toEqual(["N", "S"]); // E has 2 and W has 1
    expect(rowTotal("N")).toBe("6");
    expect(rowTotal("S")).toBe("3");
    expect(grandTotal()).toBe("9"); // 12 less the 3 that were left out
  });

  it("works from the total as the aggregator gives it, so it follows the aggregator", async () => {
    const refreshes = await render({ aggregatorName: "Integer Sum", vals: ["sales"] });
    expect(rows()).toEqual(["E", "N", "S", "W"]);
    await apply("> 50", refreshes);
    expect(rows()).toEqual(["N", "S", "W"]); // 60, 90 and 100, but not E with 5
    expect(grandTotal()).toBe("250");
    await apply("between 90 and 100", refreshes);
    expect(rows()).toEqual(["S", "W"]);
    expect(grandTotal()).toBe("190");
  });

  it("recalculates the totals of the columns from the rows that are left", async () => {
    const refreshes = await render({ cols: ["quarter"] });
    expect(colTotals()).toEqual(["7", "5"]); // Q1: 4 + 1 + 2, Q2: 2 + 2 + 1
    await apply("> 2", refreshes);
    expect(rows()).toEqual(["N", "S"]);
    expect(colTotals()).toEqual(["5", "4"]); // Q1: 4 + 1, Q2: 2 + 2
    expect(grandTotal()).toBe("9");
  });

  it("keeps the cells of the rows that stay as they were", async () => {
    const refreshes = await render({ cols: ["quarter"] });
    const cells = (region: string) =>
      container
        .find("th.pvtRowLabel")
        .filter((_, el) => $(el).text() === region)
        .closest("tr")
        .find("td.pvtVal")
        .map((_, el) => $(el).text())
        .get();
    const before = cells("N");
    await apply(">= 6", refreshes);
    expect(rows()).toEqual(["N"]);
    expect(cells("N")).toEqual(before);
    expect(before).toEqual(["4", "2"]);
  });

  it("combines with the other filters: the ticked values and the expressions are applied first", async () => {
    const refreshes = await render({ expressions: { quarter: "= Q1" } });
    // only the Q1 records count: N 4, S 1, E 2, W 0 (W has none, so it is not a row)
    expect(rows()).toEqual(["E", "N", "S"]);
    await apply(">= 2", refreshes);
    expect(rows()).toEqual(["E", "N"]);
    expect(grandTotal()).toBe("6");
  });

  it("works with more than one row attribute, taking the total of each full row", async () => {
    const refreshes = await render({ rows: ["region", "quarter"], cols: [] });
    const tableRows = () => container.find("table.pvtTable tr:has(th.pvtRowLabel)").length;
    expect(tableRows()).toBe(6); // N Q1, N Q2, S Q1, S Q2, E Q1, W Q2
    await apply(">= 2", refreshes);
    expect(tableRows()).toBe(4); // N Q1 (4), N Q2 (2), S Q2 (2), E Q1 (2); S Q1 and W Q2 have 1
    expect(grandTotal()).toBe("10");
  });

  it("can leave nothing, without an error", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const refreshes = await render();
      await apply("> 1000", refreshes);
      expect(rows()).toEqual([]);
      expect(container.find(".pvtUi").length).toBe(1);
      expect(errors).not.toHaveBeenCalled();
    } finally {
      errors.mockRestore();
    }
  });

  it("does nothing while there are no row attributes, and applies once there are", async () => {
    const refreshes = await render({ rows: [], cols: ["quarter"], rowTotalsExpression: "> 1000" });
    expect(grandTotal()).toBe("12");
    expect(refreshes[0].rowTotalsExpression).toBe("> 1000"); // it is kept
  });

  it("uses the same words as the other expressions", async () => {
    const refreshes = await render();
    await apply("<= 2 and != 1", refreshes);
    expect(rows()).toEqual(["E"]);
    await apply("in (6, 3)", refreshes);
    expect(rows()).toEqual(["N", "S"]);
    await apply("not (>= 3)", refreshes);
    expect(rows()).toEqual(["E", "W"]);
  });

  it("brings every row back when the box is emptied", async () => {
    const refreshes = await render({ rowTotalsExpression: ">= 6" });
    expect(rows()).toEqual(["N"]);
    await apply("   ", refreshes);
    expect(rows()).toEqual(["E", "N", "S", "W"]);
    expect(grandTotal()).toBe("12");
  });
});

describe("the Totals column filter: typing", () => {
  it("applies when Enter is pressed or the box loses the focus, and only when the text changed", async () => {
    const refreshes = await render();
    await apply(">= 3", refreshes, "blur");
    expect(rows()).toEqual(["N", "S"]);
    const count = refreshes.length;
    box()[0].dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }),
    );
    box().trigger("change");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(count); // the same text again does nothing
  });

  it("says what is wrong, and changes nothing until it can be read", async () => {
    const refreshes = await render({ rowTotalsExpression: ">= 6" });
    const count = refreshes.length;
    box().val("> ").trigger("input");
    box().trigger("change");
    expect(error().text()).toBe('Expected a value after ">" but found nothing at the end');
    expect(box().attr("aria-invalid")).toBe("true");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(count);
    expect(rows()).toEqual(["N"]); // the last good expression still applies

    box().val("> 2").trigger("input"); // typing takes the message away
    expect(error().text()).toBe("");
    expect(box().attr("aria-invalid")).toBeUndefined();
  });

  it("takes back what was typed with Esc, and leaves the applied expression alone", async () => {
    const refreshes = await render({ rowTotalsExpression: ">= 6" });
    box().val("nonsense (").trigger("input");
    box().trigger("change");
    expect(error().text()).not.toBe("");
    const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    box()[0].dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(true);
    expect(box().val()).toBe(">= 6");
    expect(error().text()).toBe("");
    expect(refreshes).toHaveLength(1);
  });

  it("leaves Esc alone when nothing was typed", async () => {
    await render({ rowTotalsExpression: ">= 6" });
    const escape = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
    box()[0].dispatchEvent(escape);
    expect(escape.defaultPrevented).toBe(false);
  });
});

describe("the Totals column filter: the options, the state and the configuration", () => {
  it("starts with the rowTotalsExpression option, shown in the box", async () => {
    const refreshes = await render({ rowTotalsExpression: " >= 3 " });
    expect(rows()).toEqual(["N", "S"]);
    expect(box().val()).toBe(">= 3");
    expect(refreshes[0].rowTotalsExpression).toBe(">= 3");
  });

  it("is in the configuration given to onRefresh, empty when there is no filter", async () => {
    const refreshes = await render();
    expect(refreshes[0].rowTotalsExpression).toBe("");
    await apply("> 5", refreshes);
    expect(refreshes[refreshes.length - 1].rowTotalsExpression).toBe("> 5");
  });

  it("is saved with the state and restored, and wins over the option", async () => {
    const storageKey = "pvt-totals-test";
    const refreshes = await render({ storageKey });
    await apply(">= 6", refreshes);
    expect(JSON.parse(localStorage.getItem(storageKey) as string).rowTotalsExpression).toBe(">= 6");
    container.remove();

    await render({ storageKey, rowTotalsExpression: "> 0" });
    expect(rows()).toEqual(["N"]);
    expect(box().val()).toBe(">= 6");
  });

  it("is kept when the interface is drawn again", async () => {
    const refreshes = await render();
    await apply(">= 6", refreshes);
    const count = refreshes.length;
    container.pivotUI(data, { rows: ["region"] });
    await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(count));
    expect(rows()).toEqual(["N"]);
    expect(box().val()).toBe(">= 6");
  });

  it("is reported and ignored when it cannot be read, or is not text", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await render({ rowTotalsExpression: "> (" });
      expect(rows()).toEqual(["E", "N", "S", "W"]);
      expect(errors).toHaveBeenCalledTimes(1);
      expect(String(errors.mock.calls[0][0])).toContain("Totals column");
      expect(box().val()).toBe("");
      container.remove();
      await render({ rowTotalsExpression: 5 as unknown as string });
      expect(rows()).toEqual(["E", "N", "S", "W"]);
    } finally {
      errors.mockRestore();
    }
  });

  it("still applies when the controls are hidden (showUI: false)", async () => {
    await render({ showUI: false, rowTotalsExpression: ">= 6" });
    expect(rows()).toEqual(["N"]);
  });
});
