import $ from "jquery";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/pivot";
import "../src/viewer";
import "../src/export_renderers";
import "../src/locales/fr";
import type { PivotUIOptions } from "../src/types";

/*
 * The filter in the header of each column: an arrow opens a box with an expression, and the rows whose
 * cell in that column does not pass it are left out. The headers always stay.
 *
 * The data, worked out by hand. Count per region and quarter:
 *
 *        Q1  Q2   (total)
 *   E     2   .      2       (a dot is an empty cell: there is no record)
 *   N     4   2      6
 *   S     1   2      3
 *   W     .   1      1
 *  total  7   5     12
 *
 * Sum of "sales": E 2 + 3 in Q1; N 40 in Q1 and 20 in Q2; S 30 in Q1 and 60 in Q2; W 100 in Q2.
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
      {
        rows: ["region"],
        cols: ["quarter"],
        ...opts,
        onRefresh: (c) => (refreshes.push(c), resolve(refreshes)),
      },
      false,
      locale,
    );
  });
}

const arrows = () => container.find("th.pvtColLeaf button.pvtColFilter");
const arrow = (label: string) => arrows().filter((_, b) => $(b).closest("th").text() === label);
const popup = () => container.find(".pvtColumnFilterBox");
const box = () => popup().find("input.pvtExpression");
const error = () => popup().find(".pvtExpressionError");
const isOpen = () => popup().length > 0 && popup().css("display") !== "none";
const press = (key: string, target: Element | Document = box()[0]) => {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
};
const pointerDown = (target: Element) =>
  target.dispatchEvent(
    new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0 }),
  );
const rows = () =>
  container
    .find("th.pvtRowLabel")
    .map((_, el) => $(el).text())
    .get();
const headers = () =>
  container
    .find("th.pvtColLeaf")
    .map((_, el) => $(el).text())
    .get();
const rowOf = (region: string) =>
  container
    .find("th.pvtRowLabel")
    .filter((_, el) => $(el).text() === region)
    .closest("tr");
/** The cells of a row, in the order of the columns ("" for an empty cell) */
const cells = (region: string) =>
  rowOf(region)
    .find("td.pvtVal")
    .map((_, el) => $(el).text())
    .get();
const grandTotal = () => container.find("td.pvtGrandTotal").text();
const colTotals = () =>
  container
    .find("tr:has(th.pvtTotalLabel) td.pvtTotal.colTotal")
    .map((_, el) => $(el).text())
    .get();

/** Opens the box of a column, types into it, applies, and waits for the refresh that follows */
async function apply(
  label: string,
  text: string,
  refreshes: PivotUIOptions[],
  how: "enter" | "button" = "enter",
) {
  const before = refreshes.length;
  arrow(label).trigger("click");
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

describe("the column filter: the arrows", () => {
  it("puts an arrow in the header of each column, with a name that says which column", async () => {
    await render();
    expect(headers()).toEqual(["Q1", "Q2"]); // the arrows add no text, so copying the table is clean
    expect(arrows()).toHaveLength(2);
    const q1 = arrow("Q1");
    expect(q1.attr("type")).toBe("button");
    expect(q1.attr("aria-haspopup")).toBe("dialog");
    expect(q1.attr("aria-expanded")).toBe("false");
    expect(q1.attr("title")).toBe(
      "Show only the rows whose value in this column passes the expression: Q1",
    );
    expect(q1.attr("aria-label")).toBe(q1.attr("title"));
    expect(q1.hasClass("pvtFilteredAttribute")).toBe(false);
    expect(q1.text()).toBe("");
    expect(popup()).toHaveLength(0); // the box is made when it is first opened
  });

  it("is only in the lowest header of columns made of several attributes, named by all the labels", async () => {
    await render({ cols: ["quarter", "region"], rows: [] });
    expect(arrows()).toHaveLength(6); // Q1 E, Q1 N, Q1 S, Q2 N, Q2 S, Q2 W
    expect(container.find("th.pvtColLabel button.pvtColFilter")).toHaveLength(6);
    const names = arrows()
      .map((_, b) => $(b).attr("title"))
      .get();
    expect(names[0]).toMatch(/: Q1 \/ E$/);
    expect(names[5]).toMatch(/: Q2 \/ W$/);
  });

  it("is translated", async () => {
    await render({}, "fr");
    expect(arrow("Q1").attr("title")).toBe(
      "Afficher uniquement les lignes dont la valeur dans cette colonne respecte l'expression: Q1",
    );
  });

  it("is not there without a column attribute, without the controls, or in a renderer with no headers", async () => {
    await render({ cols: [] });
    expect(arrows()).toHaveLength(0);
    container.remove();
    await render({ showUI: false });
    expect(arrows()).toHaveLength(0);
    container.remove();
    await render({
      renderers: $.pivotUtilities.export_renderers,
      rendererName: "TSV Export",
    });
    expect(container.find("textarea")).toHaveLength(1);
    expect(arrows()).toHaveLength(0);
  });

  it("is in the other table renderers too", async () => {
    await render({ rendererName: "Heatmap" });
    expect(arrows()).toHaveLength(2);
  });

  it("is made again when the table is, and shows the filter that is on", async () => {
    const refreshes = await render();
    await apply("Q1", ">= 2", refreshes);
    expect(arrow("Q1").hasClass("pvtFilteredAttribute")).toBe(true);
    expect(arrow("Q1").attr("title")).toBe(
      "Show only the rows whose value in this column passes the expression: Q1 (>= 2)",
    );
    expect(arrow("Q2").hasClass("pvtFilteredAttribute")).toBe(false);
    expect(arrows()).toHaveLength(2); // not twice
  });
});

describe("the column filter: what it does", () => {
  it("leaves out the rows whose cell in the column fails, and totals what is left", async () => {
    const refreshes = await render();
    await apply("Q1", ">= 2", refreshes);
    expect(rows()).toEqual(["E", "N"]); // S has 1 and W has nothing in Q1
    expect(cells("E")).toEqual(["2", ""]);
    expect(cells("N")).toEqual(["4", "2"]);
    expect(colTotals()).toEqual(["6", "2"]);
    expect(grandTotal()).toBe("8");
  });

  it("keeps every column, even when no row is left", async () => {
    const refreshes = await render();
    await apply("Q1", "> 100", refreshes);
    expect(rows()).toEqual([]);
    expect(headers()).toEqual(["Q1", "Q2"]);
    expect(arrows()).toHaveLength(2);
    expect(container.find(".pvtUi").length).toBe(1);
    await apply("Q1", "", refreshes); // so the filter can be taken off again
    expect(rows()).toEqual(["E", "N", "S", "W"]);
  });

  it("keeps a column that the rows left have nothing in", async () => {
    const refreshes = await render();
    await apply("Q1", "= 2", refreshes); // only E, which has nothing in Q2
    expect(rows()).toEqual(["E"]);
    expect(headers()).toEqual(["Q1", "Q2"]);
    expect(cells("E")).toEqual(["2", ""]);
  });

  it("uses an empty cell as an empty value", async () => {
    const refreshes = await render();
    await apply("Q2", "is empty", refreshes);
    expect(rows()).toEqual(["E"]);
    await apply("Q2", "is not empty", refreshes);
    expect(rows()).toEqual(["N", "S", "W"]);
    await apply("Q2", "> 0", refreshes); // an empty cell is never in order
    expect(rows()).toEqual(["N", "S", "W"]);
  });

  it("needs a row to pass every column filter that is on", async () => {
    const refreshes = await render();
    await apply("Q1", ">= 1", refreshes);
    expect(rows()).toEqual(["E", "N", "S"]);
    await apply("Q2", ">= 2", refreshes);
    expect(rows()).toEqual(["N", "S"]);
    expect(colTotals()).toEqual(["5", "4"]);
    expect(grandTotal()).toBe("9");
  });

  it("tests the value of the cell as the aggregator gives it, not the text with its formatting", async () => {
    const refreshes = await render({ aggregatorName: "Integer Sum", vals: ["sales"] });
    expect(cells("S")).toEqual(["30", "60"]);
    await apply("Q2", "between 60 and 100", refreshes);
    expect(rows()).toEqual(["S", "W"]);
    expect(grandTotal()).toBe("190"); // 30 + 60 + 100
  });

  it("works with the filter on the Totals column, and with the other filters", async () => {
    const refreshes = await render({
      rowTotalsExpression: ">= 3",
      expressions: { region: "!= S" },
    });
    expect(rows()).toEqual(["N"]); // E has 2 and W has 1; S is filtered out
    await apply("Q1", ">= 5", refreshes);
    expect(rows()).toEqual([]);
    expect(headers()).toEqual(["Q1", "Q2"]);
  });

  it("keeps the columns that have no records left because of the other filters out of it", async () => {
    // the ticked values and the expressions of the attributes decide which columns there are
    const refreshes = await render({ expressions: { quarter: "= Q1" } });
    expect(headers()).toEqual(["Q1"]);
    await apply("Q1", ">= 2", refreshes);
    expect(rows()).toEqual(["E", "N"]);
    expect(headers()).toEqual(["Q1"]);
  });

  it("brings the rows back when the box is emptied", async () => {
    const refreshes = await render({ columnExpressions: { Q1: ">= 4" } });
    expect(rows()).toEqual(["N"]);
    await apply("Q1", "   ", refreshes);
    expect(rows()).toEqual(["E", "N", "S", "W"]);
    expect(arrow("Q1").hasClass("pvtFilteredAttribute")).toBe(false);
  });

  it("does nothing while there are no row attributes, and keeps the filter for when there are", async () => {
    const refreshes = await render({ rows: [], columnExpressions: { Q1: "> 100" } });
    expect(grandTotal()).toBe("12");
    expect(refreshes[0].columnExpressions).toEqual({ Q1: "> 100" });
  });

  it("names a column of several attributes by its labels joined with a slash", async () => {
    await render({ cols: ["quarter", "region"], rows: [], columnExpressions: { "Q1 / N": "> 0" } });
    expect(container.find("th.pvtColLeaf button.pvtFilteredAttribute")).toHaveLength(1);
    expect(container.find("th.pvtColLeaf button.pvtFilteredAttribute").closest("th").text()).toBe(
      "N",
    );
  });

  it("follows the column order set by the totals, which the filter changes", async () => {
    const refreshes = await render({ colOrder: "value_z_to_a" });
    expect(headers()).toEqual(["Q1", "Q2"]); // 7, then 5
    await apply("Q1", "<= 2", refreshes); // E and S are left: Q1 totals 3, Q2 totals 2
    expect(rows()).toEqual(["E", "S"]);
    expect(headers()).toEqual(["Q1", "Q2"]);
    await apply("Q1", "= 1", refreshes); // S only: Q1 1, Q2 2
    expect(headers()).toEqual(["Q2", "Q1"]);
    expect(arrow("Q1").hasClass("pvtFilteredAttribute")).toBe(true); // it is still Q1's arrow
  });
});

describe("the column filter: the box", () => {
  it("opens with a click, with the name of the column, and the box takes the focus so Esc works", async () => {
    await render();
    arrow("Q1").trigger("click");
    expect(isOpen()).toBe(true);
    expect(arrow("Q1").attr("aria-expanded")).toBe("true");
    expect(popup().attr("role")).toBe("dialog");
    expect(popup().attr("aria-label")).toBe("Q1");
    expect(popup().find("h4").text()).toBe("Q1");
    expect(popup().hasClass("pvtFilterBox")).toBe(true);
    expect(box().val()).toBe("");
    expect(box().attr("placeholder")).toBe("e.g. >= 30 and < 50");
    expect(box().attr("aria-label")).toBe("Expression: Q1");
    expect(
      popup()
        .find("button")
        .map((_, b) => $(b).text())
        .get(),
    ).toEqual(["Apply", "Cancel"]);
    expect(document.activeElement).toBe(popup()[0]);
  });

  it("is one box, moved to the arrow that is used, with the text of that column", async () => {
    const refreshes = await render({ columnExpressions: { Q2: "> 1" } });
    expect(refreshes).toHaveLength(1);
    arrow("Q1").trigger("click");
    expect(box().val()).toBe("");
    arrow("Q2").trigger("click");
    expect(popup()).toHaveLength(1);
    expect(popup().find("h4").text()).toBe("Q2");
    expect(box().val()).toBe("> 1");
    expect(arrow("Q1").attr("aria-expanded")).toBe("false");
    expect(arrow("Q2").attr("aria-expanded")).toBe("true");
  });

  it("opens from the keyboard (a click with no pointer), and puts the focus in the text box", async () => {
    await render();
    arrow("Q1")[0].click();
    expect(isOpen()).toBe(true);
    expect(document.activeElement).toBe(box()[0]);
  });

  it("closes when its arrow is used again", async () => {
    await render();
    arrow("Q1").trigger("click");
    arrow("Q1").trigger("click");
    expect(isOpen()).toBe(false);
    expect(arrow("Q1").attr("aria-expanded")).toBe("false");
  });

  it("applies with Enter or the Apply button, closes, and only refreshes when the text changed", async () => {
    const refreshes = await render();
    await apply("Q1", ">= 2", refreshes, "button");
    expect(rows()).toEqual(["E", "N"]);
    expect(isOpen()).toBe(false);
    const count = refreshes.length;
    arrow("Q1").trigger("click");
    expect(box().val()).toBe(">= 2");
    press("Enter"); // the same text again does nothing, and the box closes
    expect(isOpen()).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(count);
  });

  it("says what is wrong, stays open, and changes nothing until it can be read", async () => {
    const refreshes = await render({ columnExpressions: { Q1: ">= 4" } });
    const count = refreshes.length;
    arrow("Q1").trigger("click");
    box().val("> ").trigger("input");
    press("Enter");
    expect(error().text()).toBe('Expected a value after ">" but found nothing at the end');
    expect(error().attr("role")).toBe("alert");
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

  it("closes with Esc, takes back what was typed, and gives the focus back to the arrow", async () => {
    const refreshes = await render({ columnExpressions: { Q1: ">= 4" } });
    arrow("Q1")[0].click();
    box().val("nonsense (").trigger("input");
    press("Enter"); // an error is showing now
    expect(error().text()).not.toBe("");
    const escape = press("Escape");
    expect(escape.defaultPrevented).toBe(true);
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toBe(arrow("Q1")[0]);
    arrow("Q1").trigger("click");
    expect(box().val()).toBe(">= 4");
    expect(error().text()).toBe("");
    expect(box().attr("aria-invalid")).toBeUndefined();
    expect(refreshes).toHaveLength(1);
  });

  it("leaves Esc alone when the box is closed", async () => {
    await render();
    arrow("Q1").trigger("click");
    arrow("Q1").trigger("click");
    expect(press("Escape", document.body).defaultPrevented).toBe(false);
  });

  it("closes with Cancel, taking back what was typed", async () => {
    const refreshes = await render();
    arrow("Q1").trigger("click");
    box().val(">= 2").trigger("input");
    popup().find("button").last().trigger("click");
    expect(isOpen()).toBe(false);
    arrow("Q1").trigger("click");
    expect(box().val()).toBe("");
    expect(refreshes).toHaveLength(1);
    expect(rows()).toEqual(["E", "N", "S", "W"]);
  });

  it("closes with a press outside it, taking back what was typed and leaving the focus there", async () => {
    const refreshes = await render();
    const elsewhere = $("<input>").appendTo(document.body);
    try {
      arrow("Q1").trigger("click");
      box().val(">= 2").trigger("input");
      elsewhere[0].focus();
      pointerDown(elsewhere[0]);
      expect(isOpen()).toBe(false);
      expect(document.activeElement).toBe(elsewhere[0]);
      expect(refreshes).toHaveLength(1);
    } finally {
      elsewhere.remove();
    }
  });

  it("stays open for a press inside it or on its arrow, and moves to another arrow when that is pressed", async () => {
    await render();
    arrow("Q1").trigger("click");
    for (const target of [box()[0], popup()[0], arrow("Q1")[0]]) {
      pointerDown(target);
      expect(isOpen()).toBe(true);
    }
    pointerDown(arrow("Q2")[0]); // outside Q1's box: it closes, and the click that follows opens Q2's
    expect(isOpen()).toBe(false);
    arrow("Q2").trigger("click");
    expect(isOpen()).toBe(true);
    expect(popup().find("h4").text()).toBe("Q2");
  });

  it("does not apply when the text box loses the focus", async () => {
    const refreshes = await render();
    arrow("Q1").trigger("click");
    box().val(">= 2").trigger("input").trigger("change").trigger("blur");
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(1);
    expect(rows()).toEqual(["E", "N", "S", "W"]);
  });

  it("gives the focus to the new arrow of the column after the table is drawn again", async () => {
    const refreshes = await render();
    arrow("Q1")[0].click();
    box().val(">= 2").trigger("input");
    const before = refreshes.length;
    press("Enter");
    await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(before));
    expect(document.activeElement).toBe(arrow("Q1")[0]);
    expect(document.activeElement?.isConnected).toBe(true);
  });

  it("does not take the focus when it was somewhere else", async () => {
    const refreshes = await render();
    const elsewhere = $("<input>").appendTo(document.body);
    try {
      arrow("Q1").trigger("click");
      box().val(">= 2").trigger("input");
      const before = refreshes.length;
      elsewhere[0].focus();
      popup().find("button").first().trigger("click");
      await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(before));
      expect(document.activeElement).toBe(elsewhere[0]);
    } finally {
      elsewhere.remove();
    }
  });

  it("is labelled with the text of the column, which may be anything", async () => {
    container = $("<div>").appendTo(document.body);
    const refreshes: PivotUIOptions[] = [];
    await new Promise<void>((resolve) => {
      container.pivotUI([{ r: "a", c: "<b>bold</b>" }], {
        rows: ["r"],
        cols: ["c"],
        onRefresh: (c) => (refreshes.push(c), resolve()),
      });
    });
    expect(container.find("th.pvtColLeaf b")).toHaveLength(0);
    arrow("<b>bold</b>").trigger("click");
    expect(popup().find("h4").text()).toBe("<b>bold</b>");
    expect(popup().find("h4 b")).toHaveLength(0);
  });
});

describe("the column filter: the options, the state and the configuration", () => {
  it("starts with the columnExpressions option, shown in the box", async () => {
    const refreshes = await render({ columnExpressions: { Q1: " >= 4 " } });
    expect(rows()).toEqual(["N"]);
    expect(refreshes[0].columnExpressions).toEqual({ Q1: ">= 4" });
    arrow("Q1").trigger("click");
    expect(box().val()).toBe(">= 4");
  });

  it("is in the configuration given to onRefresh, empty when there is no filter", async () => {
    const refreshes = await render();
    expect(refreshes[0].columnExpressions).toEqual({});
    await apply("Q1", "> 1", refreshes);
    await apply("Q2", "> 0", refreshes);
    expect(refreshes[refreshes.length - 1].columnExpressions).toEqual({ Q1: "> 1", Q2: "> 0" });
    await apply("Q1", "", refreshes);
    expect(refreshes[refreshes.length - 1].columnExpressions).toEqual({ Q2: "> 0" });
  });

  it("is saved with the state and restored, and wins over the option", async () => {
    const storageKey = "pvt-column-test";
    const refreshes = await render({ storageKey });
    await apply("Q1", ">= 4", refreshes);
    expect(JSON.parse(localStorage.getItem(storageKey) as string).columnExpressions).toEqual({
      Q1: ">= 4",
    });
    container.remove();

    await render({ storageKey, columnExpressions: { Q1: "> 0" } });
    expect(rows()).toEqual(["N"]);
    arrow("Q1").trigger("click");
    expect(box().val()).toBe(">= 4");
  });

  it("is kept when the interface is drawn again", async () => {
    const refreshes = await render();
    await apply("Q1", ">= 4", refreshes);
    const count = refreshes.length;
    container.pivotUI(data, { rows: ["region"], cols: ["quarter"] });
    await vi.waitFor(() => expect(refreshes.length).toBeGreaterThan(count));
    expect(rows()).toEqual(["N"]);
  });

  it("ignores a label that is not a column, and keeps it for when it is one", async () => {
    const refreshes = await render({ columnExpressions: { Q9: "> 100" } });
    expect(rows()).toEqual(["E", "N", "S", "W"]);
    expect(headers()).toEqual(["Q1", "Q2"]);
    await apply("Q1", "> 3", refreshes);
    expect(refreshes[refreshes.length - 1].columnExpressions).toEqual({ Q9: "> 100", Q1: "> 3" });
  });

  it("is reported and ignored when it cannot be read, or is not text", async () => {
    const errors = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await render({ columnExpressions: { Q1: "> (", Q2: 5 as unknown as string } });
      expect(rows()).toEqual(["E", "N", "S", "W"]);
      expect(errors).toHaveBeenCalledTimes(1);
      expect(String(errors.mock.calls[0][0])).toContain('column "Q1"');
      container.remove();
      await render({ columnExpressions: "Q1" as unknown as Record<string, string> });
      expect(rows()).toEqual(["E", "N", "S", "W"]);
    } finally {
      errors.mockRestore();
    }
  });

  it("still applies when the controls are hidden (showUI: false), without the arrows", async () => {
    await render({ showUI: false, columnExpressions: { Q1: ">= 4" } });
    expect(rows()).toEqual(["N"]);
    expect(arrows()).toHaveLength(0);
  });

  it("uses a data class given by the page, and leaves it alone", async () => {
    let made = 0;
    const base = $.pivotUtilities.PivotData;
    class Counting extends base {
      constructor(...args: ConstructorParameters<typeof base>) {
        super(...args);
        made++;
      }
    }
    await render({ dataClass: Counting, columnExpressions: { Q1: ">= 4" } });
    expect(made).toBeGreaterThan(0);
    expect(rows()).toEqual(["N"]);
    expect(headers()).toEqual(["Q1", "Q2"]);
  });
});

describe("the column filter in the viewer", () => {
  it("keeps the arrow when a label becomes a link", async () => {
    container = $("<div>").appendTo(document.body);
    const link = '<a href="https://example.com/q1">Q1</a>';
    await new Promise<void>((resolve) => {
      container.pivotViewer(
        [
          { r: "a", c: link },
          { r: "b", c: link },
        ],
        {
          storageKey: "pvt-column-viewer-test",
          fitToWindow: false,
          pivotUI: { rows: ["r"], cols: ["c"], onRefresh: () => resolve() },
        },
      );
    });
    await vi.waitFor(() => expect(container.find("th.pvtColLeaf a").length).toBe(1));
    expect(container.find("th.pvtColLeaf a").attr("href")).toBe("https://example.com/q1");
    expect(container.find("th.pvtColLeaf button.pvtColFilter")).toHaveLength(1);
  });
});
