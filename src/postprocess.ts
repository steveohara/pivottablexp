import $ from "jquery";
import type { RendererOptions } from "./types";

type ColorScaleGenerator = (values: number[]) => (x: number) => string;

/** A cell that has a numeric value, with that value */
interface Cell {
  x: number;
  el: HTMLElement;
}

/**
 * The cells in scope that have a numeric value, each read once.
 * The cells are read from the NodeList itself: jQuery's own find() spreads the matches into a function
 * call, which throws a RangeError (the stack is exceeded) once there are about 125,000 of them.
 */
function numericCells(table: JQuery, scope: string): Cell[] {
  const found: Cell[] = [];
  for (const root of table.get()) {
    const cells = root.querySelectorAll<HTMLElement>(scope);
    for (let i = 0; i < cells.length; i++) {
      const el = cells[i];
      // jQuery reads data-value as it always has: "12" is the number 12
      const x = $(el).data("value");
      if (x != null && isFinite(x)) found.push({ x, el });
    }
  }
  return found;
}

/**
 * Sorts the cells into one list for each row (or column), using the number in their class name
 * ("row3", "col0"). There is a list for every index below count, empty if no cell has it, and a cell
 * with a larger index is left out. One pass: searching the table for each index in turn would take
 * time in proportion to the square of the number of rows.
 */
function groupByIndex(cells: Cell[], axis: "row" | "col", count: number): Cell[][] {
  const groups: Cell[][] = Array.from({ length: Math.max(0, count) || 0 }, () => []);
  const pattern = new RegExp(`(?:^|\\s)${axis}(\\d+)(?:\\s|$)`);
  for (const cell of cells) {
    const found = pattern.exec(cell.el.className);
    if (found) groups[Number(found[1])]?.push(cell);
  }
  return groups;
}

/** The smallest and largest of the values (Math.min(...values) fails on a long list) */
export function extent(values: number[]): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const x of values) {
    if (x < min) min = x;
    if (x > max) max = x;
  }
  return { min, max };
}

/*
 * Heatmap post-processing
 */
$.fn.heatmap = function (this: JQuery, scope = "heatmap", opts?: RendererOptions) {
  const numRows = this.data("numrows") as number;
  const numCols = this.data("numcols") as number;

  // given a series of values
  // must return a function to map a given value to a CSS color
  const colorScaleGenerator: ColorScaleGenerator =
    opts?.heatmap?.colorScaleGenerator ??
    ((values) => {
      const { min, max } = extent(values);
      return (x) => {
        const nonRed = 255 - Math.round((255 * (x - min)) / (max - min));
        return `rgb(255,${nonRed},${nonRed})`;
      };
    });

  const heatmapper = (cells: Cell[]) => {
    const colorScale = colorScaleGenerator(cells.map((cell) => cell.x));
    for (const { x, el } of cells) el.style.backgroundColor = colorScale(x);
  };

  switch (scope) {
    case "heatmap":
      heatmapper(numericCells(this, ".pvtVal"));
      break;
    case "rowheatmap":
      groupByIndex(numericCells(this, ".pvtVal"), "row", numRows).forEach(heatmapper);
      break;
    case "colheatmap":
      groupByIndex(numericCells(this, ".pvtVal"), "col", numCols).forEach(heatmapper);
      break;
  }

  heatmapper(numericCells(this, ".pvtTotal.rowTotal"));
  heatmapper(numericCells(this, ".pvtTotal.colTotal"));

  return this;
};

/*
 * Barchart post-processing
 */
$.fn.barchart = function (this: JQuery) {
  const numRows = this.data("numrows") as number;

  const barcharter = (cells: Cell[]) => {
    const { min, max: highest } = extent(cells.map((cell) => cell.x));
    const max = highest < 0 ? 0 : highest;
    let range = max;
    if (min < 0) range = max - min;
    const scaler = (x: number) => (100 * x) / (1.4 * range);

    // built with the DOM, not jQuery: there is one of these for every cell, and jQuery searches
    // what it is given each time it empties or fills a cell
    for (const { x: value, el } of cells) {
      let x = value;
      let bgColor = "gray";
      let bBase = 0;
      if (min < 0) bBase = scaler(-min);
      if (x < 0) {
        bBase += scaler(x);
        bgColor = "darkred";
        x = -x;
      }

      const bar = document.createElement("div");
      Object.assign(bar.style, {
        position: "absolute",
        bottom: bBase + "%",
        left: "0",
        right: "0",
        height: scaler(x) + "%",
        backgroundColor: bgColor,
      });

      const label = document.createElement("div");
      label.textContent = el.textContent;
      Object.assign(label.style, {
        position: "relative",
        paddingLeft: "5px",
        paddingRight: "5px",
      });

      const wrapper = document.createElement("div");
      Object.assign(wrapper.style, { position: "relative", height: "55px" });
      wrapper.append(bar, label);

      Object.assign(el.style, { padding: "0", paddingTop: "5px", textAlign: "center" });
      el.textContent = "";
      el.appendChild(wrapper);
    }
  };

  groupByIndex(numericCells(this, ".pvtVal"), "row", numRows).forEach(barcharter);
  barcharter(numericCells(this, ".pvtTotal.colTotal"));

  return this;
};
