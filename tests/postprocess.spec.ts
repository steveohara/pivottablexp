import $ from "jquery";
import { describe, expect, it } from "vitest";
import "../src/pivot";
import { extent } from "../src/postprocess";

/*
 * The heatmap and the barchart, which colour or redraw the cells of a table the renderer has made.
 */

/** A table with one row of cells holding these values, laid out the way the table renderer does */
function tableOf(values: number[], totals: number[] = []): JQuery {
  const cells = values.map((v, j) => `<td class="pvtVal row0 col${j}" data-value="${v}">${v}</td>`);
  const totalCells = totals.map((v) => `<td class="pvtTotal colTotal" data-value="${v}">${v}</td>`);
  return $(
    `<table data-numrows="1" data-numcols="${values.length}"><tbody><tr>` +
      cells.join("") +
      `</tr><tr>${totalCells.join("")}</tr></tbody></table>`,
  );
}

const background = (table: JQuery, j: number) => table.find(`td.col${j}`).css("background-color");

/** A percentage as the DOM reports it, which may be rounded */
const percent = (text: string | undefined) => parseFloat(text ?? "");

// More cells than can be spread into a function call (the limit is about 123,000 in Node and Chrome).
// It takes a few seconds to colour a table this size, so it is used only where it matters.
const HUGE = 140000;

describe("$.fn.heatmap()", () => {
  it("colours the smallest value white and the largest red", () => {
    const table = tableOf([0, 5, 10]).heatmap();
    expect(background(table, 0)).toBe("rgb(255, 255, 255)");
    expect(background(table, 1)).toBe("rgb(255, 127, 127)");
    expect(background(table, 2)).toBe("rgb(255, 0, 0)");
  });

  it("scales the totals row separately from the cells", () => {
    const table = tableOf([0, 10], [100, 200]).heatmap();
    const totals = table.find("td.pvtTotal");
    expect(totals.eq(0).css("background-color")).toBe("rgb(255, 255, 255)");
    expect(totals.eq(1).css("background-color")).toBe("rgb(255, 0, 0)");
  });

  it("works on a table with more cells than can be spread into a function call", () => {
    const values = Array.from({ length: HUGE }, (_, j) => j);
    const table = tableOf(values).heatmap();
    expect(background(table, 0)).toBe("rgb(255, 255, 255)");
    expect(background(table, HUGE - 1)).toBe("rgb(255, 0, 0)");
  }, 60000);

  it("passes the values to a colour scale of its own", () => {
    const seen: number[][] = [];
    const table = tableOf([1, 2, 3]).heatmap("heatmap", {
      heatmap: {
        colorScaleGenerator: (values: number[]) => {
          seen.push(values);
          return () => "rgb(1, 2, 3)";
        },
      },
    });
    // once for the cells, then once for each of the totals (which this table does not have)
    expect(seen[0]).toEqual([1, 2, 3]);
    expect(background(table, 1)).toBe("rgb(1, 2, 3)");
  });
});

describe("$.fn.barchart()", () => {
  const bar = (table: JQuery, j: number) =>
    table.find(`td.col${j}`).children("div").children("div").first();

  it("draws bars in proportion to the values, with the number kept as text", () => {
    const table = tableOf([5, 10]).barchart();
    expect(table.find("td.col0").text()).toBe("5");
    expect(percent(bar(table, 0).css("height"))).toBeCloseTo((100 * 5) / (1.4 * 10), 3);
    expect(percent(bar(table, 1).css("height"))).toBeCloseTo((100 * 10) / (1.4 * 10), 3);
  });

  it("draws a negative value in dark red, below the line of the positive ones", () => {
    const table = tableOf([-5, 10]).barchart();
    // the colour is written by name, and a browser reports it as rgb
    expect(["darkred", "rgb(139, 0, 0)"]).toContain(bar(table, 0).css("background-color"));
    expect(["gray", "rgb(128, 128, 128)"]).toContain(bar(table, 1).css("background-color"));
    // the range is 15 (from -5 to 10), so the bar of 10 stands on the line, which is 5 up
    expect(percent(bar(table, 1).css("bottom"))).toBeCloseTo((100 * 5) / (1.4 * 15), 3);
  });
});

/*
 * The scopes that scale each row, or each column, on its own. The counts are
 *            x   y  | row total
 *   A        1   2  | 3
 *   B        3   6  | 9
 *   col total 4   8
 */
const grid = [
  ...[1].map(() => ({ r: "A", c: "x" })),
  ...[1, 1].map(() => ({ r: "A", c: "y" })),
  ...[1, 1, 1].map(() => ({ r: "B", c: "x" })),
  ...[1, 1, 1, 1, 1, 1].map(() => ({ r: "B", c: "y" })),
];
const WHITE = "rgb(255, 255, 255)";
const RED = "rgb(255, 0, 0)";

function rendered(renderer: string, records: object[] = grid): JQuery {
  return $("<div>").pivot(records, {
    rows: ["r"],
    cols: ["c"],
    renderer: $.pivotUtilities.renderers[renderer],
  });
}
const cell = (table: JQuery, row: number, col: number) => table.find(`td.row${row}.col${col}`);
const colours = (table: JQuery) =>
  [cell(table, 0, 0), cell(table, 0, 1), cell(table, 1, 0), cell(table, 1, 1)].map((c) =>
    c.css("background-color"),
  );

describe("the heatmap renderers", () => {
  it("Heatmap scales all the cells together", () => {
    // 1 is the smallest and 6 the largest, so 3 and 2 are in between
    const table = rendered("Heatmap");
    expect(cell(table, 0, 0).css("background-color")).toBe(WHITE);
    expect(cell(table, 1, 1).css("background-color")).toBe(RED);
    expect(cell(table, 0, 1).css("background-color")).not.toBe(RED);
    expect(cell(table, 1, 0).css("background-color")).not.toBe(WHITE);
  });

  it("Row Heatmap scales each row on its own", () => {
    expect(colours(rendered("Row Heatmap"))).toEqual([WHITE, RED, WHITE, RED]);
  });

  it("Col Heatmap scales each column on its own", () => {
    expect(colours(rendered("Col Heatmap"))).toEqual([WHITE, WHITE, RED, RED]);
  });

  it.each(["Heatmap", "Row Heatmap", "Col Heatmap"])(
    "%s scales the row totals, and the column totals, each together",
    (renderer) => {
      const table = rendered(renderer);
      const rowTotals = table.find("td.pvtTotal.rowTotal");
      expect(rowTotals.eq(0).css("background-color")).toBe(WHITE);
      expect(rowTotals.eq(1).css("background-color")).toBe(RED);
      const colTotals = table.find("td.pvtTotal.colTotal");
      expect(colTotals.eq(0).css("background-color")).toBe(WHITE);
      expect(colTotals.eq(1).css("background-color")).toBe(RED);
    },
  );

  it("Row Heatmap asks a colour scale of its own for each row, then for the two kinds of total", () => {
    const calls: number[][] = [];
    $("<div>").pivot(grid, {
      rows: ["r"],
      cols: ["c"],
      renderer: $.pivotUtilities.renderers["Row Heatmap"],
      rendererOptions: {
        heatmap: {
          colorScaleGenerator: (values: number[]) => {
            calls.push(values);
            return () => "rgb(9, 9, 9)";
          },
        },
      },
    });
    expect(calls).toEqual([
      [1, 2],
      [3, 6],
      [3, 9],
      [4, 8],
    ]);
  });

  it("Col Heatmap asks for each column", () => {
    const calls: number[][] = [];
    $("<div>").pivot(grid, {
      rows: ["r"],
      cols: ["c"],
      renderer: $.pivotUtilities.renderers["Col Heatmap"],
      rendererOptions: {
        heatmap: {
          colorScaleGenerator: (values: number[]) => {
            calls.push(values);
            return () => "rgb(9, 9, 9)";
          },
        },
      },
    });
    expect(calls).toEqual([
      [1, 3],
      [2, 6],
      [3, 9],
      [4, 8],
    ]);
  });
});

describe("Table Barchart", () => {
  const height = (c: JQuery) => parseFloat(c.children("div").children("div").first().css("height"));

  it("scales each row on its own, and the column totals together", () => {
    const table = rendered("Table Barchart");
    // the longest bar in a row is 100 / 1.4 of the height, and the others in proportion
    expect(height(cell(table, 0, 0))).toBeCloseTo(100 / 1.4 / 2, 3);
    expect(height(cell(table, 0, 1))).toBeCloseTo(100 / 1.4, 3);
    expect(height(cell(table, 1, 0))).toBeCloseTo(100 / 1.4 / 2, 3);
    expect(height(cell(table, 1, 1))).toBeCloseTo(100 / 1.4, 3);
    const totals = table.find("td.pvtTotal.colTotal");
    expect(height(totals.eq(0))).toBeCloseTo(100 / 1.4 / 2, 3);
    expect(height(totals.eq(1))).toBeCloseTo(100 / 1.4, 3);
  });

  it("keeps the numbers as text, and leaves the row totals alone", () => {
    const table = rendered("Table Barchart");
    expect(cell(table, 1, 1).text()).toBe("6");
    expect(table.find("td.pvtTotal.rowTotal").eq(1).text()).toBe("9");
    expect(table.find("td.pvtTotal.rowTotal div").length).toBe(0);
  });
});

describe("the number of queries of the table", () => {
  /** A table of this many rows and columns, counting how many times the browser is asked to search it */
  function queries(renderer: string, size: number): number {
    const records = Array.from({ length: size }, (_, i) => ({ r: "r" + i, c: "c" + i }));
    const original = Element.prototype.querySelectorAll;
    let count = 0;
    Element.prototype.querySelectorAll = function (this: Element, ...args: [string]) {
      count++;
      return original.apply(this, args);
    } as typeof original;
    try {
      rendered(renderer, records);
    } finally {
      Element.prototype.querySelectorAll = original;
    }
    return count;
  }

  it.each(["Row Heatmap", "Col Heatmap", "Table Barchart"])(
    "%s does not search the table again for each row",
    (renderer) => {
      // a search for every row or column would make the first of these about 12 times the second
      expect(queries(renderer, 60)).toBeLessThanOrEqual(queries(renderer, 5) + 2);
    },
  );
});

describe("extent()", () => {
  it("finds the smallest and the largest value", () => {
    expect(extent([3, -2, 7, 0])).toEqual({ min: -2, max: 7 });
  });

  it("has no values to find in an empty list, as Math.min() and Math.max() have none", () => {
    expect(extent([])).toEqual({ min: Infinity, max: -Infinity });
  });

  it("works on a list too long to spread into Math.min and Math.max", () => {
    const values = Array.from({ length: 300000 }, (_, i) => i - 100);
    expect(() => Math.max(...values)).toThrow(RangeError);
    expect(extent(values)).toEqual({ min: -100, max: 299899 });
  });
});
