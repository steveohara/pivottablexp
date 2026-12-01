import $ from "jquery";
import { describe, expect, it } from "vitest";
import "../src/pivot";
import type { PivotData } from "../src/pivotdata";
import type { Value } from "../src/types";

/*
 * The clickCallback option of the table renderer is called with the event, the value of the cell that was
 * clicked, the attributes and values that the cell stands for, and the PivotData.
 *
 *            x   y | row total
 *   A        1   2 | 3
 *   B        3   0 | 3        (nothing for B and y)
 */
const data = [
  { r: "A", c: "x" },
  { r: "A", c: "y" },
  { r: "A", c: "y" },
  { r: "B", c: "x" },
  { r: "B", c: "x" },
  { r: "B", c: "x" },
];

interface Click {
  event: MouseEvent;
  value: Value;
  filters: Record<string, Value>;
  pivotData: PivotData;
}

function render(renderer = "Table", clickCallback: unknown = undefined) {
  const clicks: Click[] = [];
  const table = $("<div>").pivot(data, {
    rows: ["r"],
    cols: ["c"],
    renderer: $.pivotUtilities.renderers[renderer],
    rendererOptions: {
      table: {
        clickCallback:
          clickCallback ??
          ((
            event: MouseEvent,
            value: Value,
            filters: Record<string, Value>,
            pivotData: PivotData,
          ) => clicks.push({ event, value, filters, pivotData })),
      },
    },
  });
  table.appendTo(document.body);
  return { table, clicks };
}

describe("the clickCallback of the table renderer", () => {
  it("receives the value, and the row and column of the cell", () => {
    const { table, clicks } = render();
    table.find("td.row0.col1")[0].click();
    expect(clicks).toHaveLength(1);
    expect(clicks[0].value).toBe(2);
    expect(clicks[0].filters).toEqual({ r: "A", c: "y" });
  });

  it("receives the event and the PivotData", () => {
    const { table, clicks } = render();
    const cell = table.find("td.row1.col0");
    cell[0].click();
    expect(clicks[0].event).toBeInstanceOf(MouseEvent);
    expect(clicks[0].pivotData.rowAttrs).toEqual(["r"]);
    expect(clicks[0].pivotData.getAggregator(["B"], ["x"]).value()).toBe(3);
  });

  it("sees the cell that was clicked as the currentTarget while the event is handled", () => {
    let seen: EventTarget | null = null;
    const { table } = render("Table", (event: MouseEvent) => (seen = event.currentTarget));
    const cell = table.find("td.row0.col0")[0];
    cell.click();
    expect(seen).toBe(cell);
  });

  it("receives only the row for the total of a row", () => {
    const { table, clicks } = render();
    table.find("td.rowTotal").eq(1)[0].click();
    expect(clicks[0].value).toBe(3);
    expect(clicks[0].filters).toEqual({ r: "B" });
  });

  it("receives only the column for the total of a column", () => {
    const { table, clicks } = render();
    table.find("td.colTotal").eq(1)[0].click();
    expect(clicks[0].value).toBe(2);
    expect(clicks[0].filters).toEqual({ c: "y" });
  });

  it("receives no attributes for the grand total", () => {
    const { table, clicks } = render();
    table.find("td.pvtGrandTotal")[0].click();
    expect(clicks[0].value).toBe(6);
    expect(clicks[0].filters).toEqual({});
  });

  it("is called for a cell with nothing in it, with a value of null", () => {
    const { table, clicks } = render();
    table.find("td.row1.col1")[0].click();
    expect(clicks[0].value).toBeNull();
    expect(clicks[0].filters).toEqual({ r: "B", c: "y" });
  });

  it("is called once, for each click on a cell the barchart has filled with other elements", () => {
    const { table, clicks } = render("Table Barchart");
    table.find("td.row0.col0 div div").last()[0].click();
    expect(clicks).toHaveLength(1);
    expect(clicks[0].filters).toEqual({ r: "A", c: "x" });
  });

  it("is called each time a cell is clicked, with the same attributes", () => {
    const { table, clicks } = render();
    const cell = table.find("td.row0.col0")[0];
    cell.click();
    cell.click();
    expect(clicks.map((c) => c.filters)).toEqual([
      { r: "A", c: "x" },
      { r: "A", c: "x" },
    ]);
  });

  it("is not attached to anything when there is no clickCallback", () => {
    const table = $("<div>").pivot(data, { rows: ["r"], cols: ["c"] });
    expect(table.find("td").filter((_, td) => td.onclick !== null)).toHaveLength(0);
  });

  it("gives the name of a value that is missing from the data as the text null", () => {
    const clicks: Record<string, Value>[] = [];
    const table = $("<div>").pivot([{ r: "A" }, { r: "A", c: "x" }], {
      rows: ["r"],
      cols: ["c"],
      rendererOptions: {
        table: {
          clickCallback: (_e: MouseEvent, _v: Value, f: Record<string, Value>) => clicks.push(f),
        },
      },
    });
    table.find("td.row0.col0")[0].click();
    expect(clicks).toEqual([{ r: "A", c: "null" }]);
  });
});
