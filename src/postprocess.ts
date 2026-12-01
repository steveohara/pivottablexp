import $ from "jquery";
import type { RendererOptions } from "./types";

type ColorScaleGenerator = (values: number[]) => (x: number) => string;

/** Calls f with the value and the element of every cell in scope that has a numeric value */
function forEachCell(table: JQuery, scope: string, f: (x: number, elem: JQuery) => void): void {
  table.find(scope).each(function () {
    const x = $(this).data("value");
    if (x != null && isFinite(x)) f(x, $(this));
  });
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
      const min = Math.min(...values);
      const max = Math.max(...values);
      return (x) => {
        const nonRed = 255 - Math.round((255 * (x - min)) / (max - min));
        return `rgb(255,${nonRed},${nonRed})`;
      };
    });

  const heatmapper = (cellScope: string) => {
    const values: number[] = [];
    forEachCell(this, cellScope, (x) => values.push(x));
    const colorScale = colorScaleGenerator(values);
    forEachCell(this, cellScope, (x, elem) => elem.css("background-color", colorScale(x)));
  };

  switch (scope) {
    case "heatmap":
      heatmapper(".pvtVal");
      break;
    case "rowheatmap":
      for (let i = 0; i < numRows; i++) heatmapper(`.pvtVal.row${i}`);
      break;
    case "colheatmap":
      for (let j = 0; j < numCols; j++) heatmapper(`.pvtVal.col${j}`);
      break;
  }

  heatmapper(".pvtTotal.rowTotal");
  heatmapper(".pvtTotal.colTotal");

  return this;
};

/*
 * Barchart post-processing
 */
$.fn.barchart = function (this: JQuery) {
  const numRows = this.data("numrows") as number;

  const barcharter = (scope: string) => {
    const values: number[] = [];
    forEachCell(this, scope, (x) => values.push(x));
    let max = Math.max(...values);
    if (max < 0) max = 0;
    let range = max;
    const min = Math.min(...values);
    if (min < 0) range = max - min;
    const scaler = (x: number) => (100 * x) / (1.4 * range);

    forEachCell(this, scope, (value, elem) => {
      let x = value;
      const text = elem.text();
      const wrapper = $("<div>").css({ position: "relative", height: "55px" });
      let bgColor = "gray";
      let bBase = 0;
      if (min < 0) bBase = scaler(-min);
      if (x < 0) {
        bBase += scaler(x);
        bgColor = "darkred";
        x = -x;
      }
      wrapper.append(
        $("<div>").css({
          position: "absolute",
          bottom: bBase + "%",
          left: 0,
          right: 0,
          height: scaler(x) + "%",
          "background-color": bgColor,
        }),
      );
      wrapper.append(
        $("<div>").text(text).css({
          position: "relative",
          "padding-left": "5px",
          "padding-right": "5px",
        }),
      );

      elem
        .css({ padding: 0, "padding-top": "5px", "text-align": "center" })
        .empty()
        .append(wrapper);
    });
  };

  for (let i = 0; i < numRows; i++) barcharter(`.pvtVal.row${i}`);
  barcharter(".pvtTotal.colTotal");

  return this;
};
