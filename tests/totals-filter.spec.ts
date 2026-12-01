import $ from "jquery";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/pivot";
import "../src/locales/fr";
import "../src/export_renderers";
import type { PivotUIOptions } from "../src/types";

/*
 * The filter on the Totals column: an arrow in the Totals header opens a small box (the one the arrows of the
 * column headers use). An expression typed in it leaves out the rows whose total does not pass it.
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

const button = () => container.find("th.pvtRowTotalLabel button.pvtRowTotalsFilter");
const popup = () => container.find(".pvtColumnFilterBox");
const box = () => popup().find("input.pvtExpression");
const error = () => popup().find(".pvtExpressionError");
const isOpen = () => popup().length > 0 && popup().css("display") !== "none";
const tip = "Show only the rows whose total passes the expression";
const press = (key: string, target: Element | Document = box()[0]) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};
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

/** Opens the box, types into it, applies, and waits for the refresh that follows */
async function apply(text: string, refreshes: PivotUIOptions[], how: "enter" | "button" = "enter") {
  const before = refreshes.length;
  button().trigger("click");
  box().val(text).trigger("input");
  if (how === "enter") press("Enter");
  else popup().find("button").first().trigger("click");
  await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(before));
}

beforeEach(() => localStorage.clear());
afterEach(async () => {
  await new Promise((resolve) => setTimeout(resolve, 30)); // let a refresh in progress finish
  container.remove();
});

describe("the Totals column filter: the arrow and the box", () => {
  it("is an arrow in the Totals header, with the name of what it does, and starts closed", async () => {
    await render();
    expect(button()).toHaveLength(1);
    expect(button().closest("th").text()).toBe("Totals"); // the arrow adds no text to copy
    expect(button().hasClass("pvtColFilter")).toBe(true); // it looks like the arrows of the columns
    expect(button().text()).toBe("");
    expect(button().attr("type")).toBe("button");
    expect(button().attr("aria-haspopup")).toBe("dialog");
    expect(button().attr("aria-expanded")).toBe("false");
    expect(button().attr("title")).toBe(tip);
    expect(button().attr("aria-label")).toBe(tip);
    expect(button().hasClass("pvtFilteredAttribute")).toBe(false);
    expect(popup()).toHaveLength(0); // the box is made when it is first opened
    expect(isOpen()).toBe(false);
  });

  it("is no longer in the controls beside the aggregator", async () => {
    await render({ aggregatorName: "Sum", vals: ["sales"] });
    const cell = container.find("td.pvtVals");
    expect(cell.find("button")).toHaveLength(0);
    const order = cell
      .children()
      .map((_, el) => el.className || el.tagName.toLowerCase())
      .get();
    expect(order[order.length - 1]).toBe("pvtAttrDropdown"); // the dropdowns of the aggregator come last
  });

  it("opens a box with the Totals label, an empty Expression box and Apply and Cancel", async () => {
    await render();
    button().trigger("click");
    expect(isOpen()).toBe(true);
    expect(button().attr("aria-expanded")).toBe("true");
    expect(popup().attr("role")).toBe("dialog");
    expect(popup().attr("aria-label")).toBe("Totals");
    expect(popup().find("h4").text()).toBe("Totals");
    expect(popup().hasClass("pvtFilterBox")).toBe(true);
    expect(box().val()).toBe("");
    expect(box().attr("title")).toBe(tip);
    expect(box().attr("aria-label")).toBe("Expression: Totals");
    expect(box().attr("placeholder")).toBe("e.g. >= 30 and < 50");
    expect(error().attr("role")).toBe("alert");
    expect(error().text()).toBe("");
    expect(
      popup()
        .find("button")
        .map((_, b) => $(b).text())
        .get(),
    ).toEqual(["Apply", "Cancel"]);
  });

  it("is in the header whether or not there are column attributes", async () => {
    await render({ cols: [] });
    expect(button()).toHaveLength(1);
    expect(button().closest("th").text()).toBe("Totals");
    container.remove();
    await render({ cols: ["quarter", "region"] });
    expect(button()).toHaveLength(1);
  });

  it("is translated, with the same label as the Totals header of that language", async () => {
    await render({}, "fr");
    expect(button().closest("th").text()).toBe("Totaux");
    expect(button().attr("title")).toBe(
      "Afficher uniquement les lignes dont le total respecte l'expression",
    );
    button().trigger("click");
    expect(popup().attr("aria-label")).toBe("Totaux");
    expect(popup().find("h4").text()).toBe("Totaux");
    expect(box().attr("title")).toBe(button().attr("title"));
  });

  it("is in the other table renderers, but not where there is no Totals header", async () => {
    await render({ rendererName: "Heatmap" });
    expect(button()).toHaveLength(1);
    container.remove();
    await render({ renderers: $.pivotUtilities.export_renderers, rendererName: "TSV Export" });
    expect(container.find("textarea")).toHaveLength(1);
    expect(button()).toHaveLength(0);
    container.remove();
    await render({
      showUI: false,
      rowTotalsExpression: ">= 6",
    });
    expect(button()).toHaveLength(0);
    expect(rows()).toEqual(["N"]); // the filter still applies
    container.remove();
    // a table without its Totals column has no header for the arrow either
    await render({
      cols: ["quarter"],
      rendererOptions: { table: { rowTotals: false } },
      rowTotalsExpression: ">= 6",
    });
    expect(button()).toHaveLength(0);
    expect(rows()).toEqual(["N"]);
  });

  it("shares its box with the arrows of the columns: there is one box, for whichever arrow is used", async () => {
    await render({
      cols: ["quarter"],
      rowTotalsExpression: ">= 3",
      columnExpressions: { Q1: "> 0" },
    });
    button().trigger("click");
    expect(popup().find("h4").text()).toBe("Totals");
    expect(box().val()).toBe(">= 3");
    container.find("th.pvtColLeaf button.pvtColFilter").first().trigger("click");
    expect(popup()).toHaveLength(1);
    expect(popup().find("h4").text()).toBe("Q1");
    expect(box().val()).toBe("> 0");
    expect(button().attr("aria-expanded")).toBe("false");
    button().trigger("click");
    expect(popup().find("h4").text()).toBe("Totals");
    expect(box().val()).toBe(">= 3");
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
  it("applies with Enter or the Apply button, and only when the text changed", async () => {
    const refreshes = await render();
    await apply(">= 3", refreshes, "button");
    expect(rows()).toEqual(["N", "S"]);
    expect(isOpen()).toBe(false);
    const count = refreshes.length;
    button().trigger("click");
    press("Enter"); // the same text again does nothing, and the box closes
    expect(isOpen()).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(count);
  });

  it("closes when it applies, and shows the applied text when it is opened again", async () => {
    const refreshes = await render();
    await apply("  >= 3 ", refreshes);
    expect(isOpen()).toBe(false);
    expect(button().attr("aria-expanded")).toBe("false");
    button().trigger("click");
    expect(box().val()).toBe(">= 3");
  });

  it("says what is wrong, stays open, and changes nothing until it can be read", async () => {
    const refreshes = await render({ rowTotalsExpression: ">= 6" });
    const count = refreshes.length;
    button().trigger("click");
    box().val("> ").trigger("input");
    press("Enter");
    expect(error().text()).toBe('Expected a value after ">" but found nothing at the end');
    expect(box().attr("aria-invalid")).toBe("true");
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(box()[0]);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(count);
    expect(rows()).toEqual(["N"]); // the last good expression still applies

    box().val("> 2").trigger("input"); // typing takes the message away
    expect(error().text()).toBe("");
    expect(box().attr("aria-invalid")).toBeUndefined();
  });

  it("does not apply when the text box loses the focus", async () => {
    const refreshes = await render();
    button().trigger("click");
    box().val(">= 3").trigger("input").trigger("change").trigger("blur");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(1);
    expect(rows()).toEqual(["E", "N", "S", "W"]);
  });
});

describe("the Totals column filter: the popup", () => {
  it("opens with a click, and the box takes the focus so Esc works without a keyboard", async () => {
    await render();
    button().trigger("click");
    expect(isOpen()).toBe(true);
    expect(button().attr("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(popup()[0]);
  });

  it("opens from the keyboard (a click with no pointer), and puts the focus in the text box", async () => {
    await render();
    button()[0].click();
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(box()[0]);
  });

  it("closes when the button is used again", async () => {
    await render();
    button().trigger("click");
    button().trigger("click");
    expect(isOpen()).toBe(false);
    expect(button().attr("aria-expanded")).toBe("false");
  });

  it("closes with Esc, takes back what was typed, and gives the focus back to the button", async () => {
    const refreshes = await render({ rowTotalsExpression: ">= 6" });
    button()[0].click();
    box().val("nonsense (").trigger("input");
    press("Enter"); // an error is showing now
    expect(error().text()).not.toBe("");
    const escape = press("Escape");
    expect(escape.defaultPrevented).toBe(true);
    expect(isOpen()).toBe(false);
    expect(box().val()).toBe(">= 6");
    expect(error().text()).toBe("");
    expect(box().attr("aria-invalid")).toBeUndefined();
    expect(document.activeElement).toBe(button()[0]);
    expect(refreshes).toHaveLength(1);
  });

  it("leaves Esc alone when the box is closed", async () => {
    await render({ rowTotalsExpression: ">= 6" });
    const escape = press("Escape", document.body);
    expect(escape.defaultPrevented).toBe(false);
  });

  it("closes with Cancel, taking back what was typed", async () => {
    const refreshes = await render();
    button().trigger("click");
    box().val(">= 3").trigger("input");
    popup().find("button").last().trigger("click");
    expect(isOpen()).toBe(false);
    button().trigger("click");
    expect(box().val()).toBe("");
    expect(refreshes).toHaveLength(1);
    expect(rows()).toEqual(["E", "N", "S", "W"]);
  });

  it("closes with a press outside it, taking back what was typed and leaving the focus there", async () => {
    const refreshes = await render();
    const elsewhere = $("<input>").appendTo(document.body);
    try {
      button().trigger("click");
      box().val(">= 3").trigger("input");
      elsewhere[0].focus();
      elsewhere[0].dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0 }),
      );
      expect(isOpen()).toBe(false);
      expect(document.activeElement).toBe(elsewhere[0]);
      expect(box().val()).toBe("");
      expect(refreshes).toHaveLength(1);
    } finally {
      elsewhere.remove();
    }
  });

  it("stays open for a press inside it or on its button", async () => {
    await render();
    button().trigger("click");
    for (const target of [box()[0], popup()[0], button()[0]]) {
      target.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0 }),
      );
      expect(isOpen()).toBe(true);
    }
  });

  it("marks the button while a filter is on, and says which in its tooltip", async () => {
    const refreshes = await render({ rowTotalsExpression: ">= 6" });
    expect(button().hasClass("pvtFilteredAttribute")).toBe(true);
    expect(button().attr("title")).toBe(`${tip} (>= 6)`);
    expect(button().attr("aria-label")).toBe(`${tip} (>= 6)`);
    await apply("", refreshes);
    expect(button().hasClass("pvtFilteredAttribute")).toBe(false);
    expect(button().attr("title")).toBe(tip);
    await apply("> 2", refreshes);
    expect(button().hasClass("pvtFilteredAttribute")).toBe(true);
  });

  it("is a filter box like the others, so the page can place and style it the same way", async () => {
    await render();
    button().trigger("click");
    expect(popup().hasClass("pvtFilterBox")).toBe(true);
    expect(
      popup()
        .find("button")
        .map((_, b) => $(b).text())
        .get(),
    ).toEqual(["Apply", "Cancel"]);
    expect(popup().find("h4").text()).toBe("Totals");
  });
});

describe("the Totals column filter: the options, the state and the configuration", () => {
  it("starts with the rowTotalsExpression option, shown in the box", async () => {
    const refreshes = await render({ rowTotalsExpression: " >= 3 " });
    expect(rows()).toEqual(["N", "S"]);
    button().trigger("click");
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
    button().trigger("click");
    expect(box().val()).toBe(">= 6");
  });

  it("is kept when the interface is drawn again", async () => {
    const refreshes = await render();
    await apply(">= 6", refreshes);
    const count = refreshes.length;
    container.pivotUI(data, { rows: ["region"] });
    await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(count));
    expect(rows()).toEqual(["N"]);
    button().trigger("click");
    expect(box().val()).toBe(">= 6");
  });

  it("is reported and ignored when it cannot be read, or is not text", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await render({ rowTotalsExpression: "> (" });
      expect(rows()).toEqual(["E", "N", "S", "W"]);
      expect(errors).toHaveBeenCalledTimes(1);
      expect(String(errors.mock.calls[0][0])).toContain("Totals column");
      expect(button().hasClass("pvtFilteredAttribute")).toBe(false);
      button().trigger("click");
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

  it("gives the focus to the new arrow after the table is drawn again, if it was in the box", async () => {
    const refreshes = await render();
    button()[0].click();
    box().val(">= 3").trigger("input");
    const before = refreshes.length;
    press("Enter");
    await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(before));
    expect(rows()).toEqual(["N", "S"]);
    expect(document.activeElement).toBe(button()[0]);
    expect(button()[0].isConnected).toBe(true);
  });

  it("leaves the focus where it was when it was somewhere else", async () => {
    const refreshes = await render();
    const elsewhere = $("<input>").appendTo(document.body);
    try {
      button().trigger("click");
      box().val(">= 3").trigger("input");
      const before = refreshes.length;
      elsewhere[0].focus();
      popup().find("button").first().trigger("click");
      await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(before));
      expect(document.activeElement).toBe(elsewhere[0]);
    } finally {
      elsewhere.remove();
    }
  });
});
