/* eslint-disable @typescript-eslint/no-explicit-any */
import c3 from "c3";
import $ from "jquery";
import type { PivotData } from "./pivotdata";
import type { Renderer, RendererOptions } from "./types";

interface ChartOptions {
  type?: string;
  horizontal?: boolean;
  stacked?: boolean;
}

/** The points of a scatter chart, by series: x and y values, and the cell value at each (x, y) */
interface ScatterData {
  x: Record<string, any[]>;
  y: Record<string, any[]>;
  t: Record<string, Record<string, Record<string, any>>>;
}

const colorPattern = [
  "#3366cc",
  "#dc3912",
  "#ff9900",
  "#109618",
  "#990099",
  "#0099c6",
  "#dd4477",
  "#66aa00",
  "#b82e2e",
  "#316395",
  "#994499",
  "#22aa99",
  "#aaaa11",
  "#6633cc",
  "#e67300",
  "#8b0707",
  "#651067",
  "#329262",
  "#5574a6",
  "#3b3eac",
];

function buildScatterData(pivotData: PivotData, rowKeys: any[][], colKeys: any[][]): ScatterData {
  const scatterData: ScatterData = { x: {}, y: {}, t: {} };
  for (const rowKey of rowKeys) {
    for (const colKey of colKeys) {
      const agg = pivotData.getAggregator(rowKey, colKey);
      if (agg.value() == null) continue;
      const vals = rowKey.concat(colKey);
      const series: string = vals.slice(2).join("-") || "series";
      (scatterData.x[series] ??= []).push(vals[1] ?? 0);
      (scatterData.y[series] ??= []).push(vals[0] ?? 0);
      const y = vals[0] ?? 0;
      const x = vals[1] ?? 0;
      scatterData.t[series] ??= {};
      scatterData.t[series][x] ??= {};
      scatterData.t[series][x][y] = agg.value();
    }
  }
  return scatterData;
}

const makeC3Chart =
  (chartOpts: ChartOptions = {}): Renderer =>
  (pivotData, inputOpts?: RendererOptions) => {
    const defaults = {
      localeStrings: { vs: "vs", by: "by" },
      c3: {} as Record<string, any>,
    };

    const opts = $.extend(true, {}, defaults, inputOpts);
    opts.c3.size ??= {};
    opts.c3.size.width ??= window.innerWidth / 1.4;
    opts.c3.size.height ??= window.innerHeight / 1.4 - 50;
    const type = chartOpts.type ?? "line";
    const horizontal = chartOpts.horizontal ?? false;
    const stacked = chartOpts.stacked ?? false;

    const rowKeys = pivotData.getRowKeys();
    if (rowKeys.length === 0) rowKeys.push([]);
    const colKeys = pivotData.getColKeys();
    if (colKeys.length === 0) colKeys.push([]);

    let headers = colKeys.map((h) => h.join("-"));
    let rotationAngle = 0;

    let fullAggName = pivotData.aggregatorName;
    if (pivotData.valAttrs.length) {
      fullAggName += `(${pivotData.valAttrs.join(", ")})`;
    }

    let vAxisTitle: string;
    let hAxisTitle: string;
    let groupByTitle: string;
    let titleText: string;
    let scatterData: ScatterData = { x: {}, y: {}, t: {} };
    const columns: any[][] = [];

    if (type === "scatter") {
      scatterData = buildScatterData(pivotData, rowKeys, colKeys);
      const attrs = pivotData.rowAttrs.concat(pivotData.colAttrs);
      vAxisTitle = attrs[0] ?? "";
      hAxisTitle = attrs[1] ?? "";
      groupByTitle = attrs.slice(2).join("-");
      titleText = vAxisTitle;
      if (hAxisTitle !== "") titleText += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
      if (groupByTitle !== "") titleText += ` ${opts.localeStrings.by} ${groupByTitle}`;
    } else {
      const numCharsInHAxis = headers.reduce((n, x) => n + x.length, 0);
      if (numCharsInHAxis > 50) rotationAngle = 45;

      for (const rowKey of rowKeys) {
        const rowHeader = rowKey.join("-");
        const row: any[] = [rowHeader === "" ? fullAggName : rowHeader];
        for (const colKey of colKeys) {
          const val = parseFloat(pivotData.getAggregator(rowKey, colKey).value());
          row.push(isFinite(val) ? val : null);
        }
        columns.push(row);
      }

      vAxisTitle = fullAggName;

      if (horizontal) {
        hAxisTitle = pivotData.rowAttrs.join("-");
        groupByTitle = pivotData.colAttrs.join("-");
      } else {
        hAxisTitle = pivotData.colAttrs.join("-");
        groupByTitle = pivotData.rowAttrs.join("-");
      }
      titleText = fullAggName;
      if (hAxisTitle !== "") titleText += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
      if (groupByTitle !== "") titleText += ` ${opts.localeStrings.by} ${groupByTitle}`;
    }

    const title = $("<p>", { style: "text-align: center; font-weight: bold" });
    title.text(titleText);

    const formatter = pivotData.getAggregator([], []).format;

    let params: Record<string, any> = {
      axis: {
        rotated: horizontal,
        y: { label: vAxisTitle, tick: {} },
        x: {
          label: hAxisTitle,
          tick: { rotate: rotationAngle, multiline: false },
        },
      },
      data: { type, order: null },
      tooltip: { grouped: false },
      color: { pattern: colorPattern },
    };

    params = $.extend(true, {}, params, opts.c3);
    if (type === "scatter") {
      const xs: Record<string, string> = {};
      let numSeries = 0;
      const dataColumns: any[][] = [];
      for (const s in scatterData.x) {
        numSeries += 1;
        xs[s] = s + "_x";
        dataColumns.push([s + "_x"].concat(scatterData.x[s]));
        dataColumns.push([s].concat(scatterData.y[s]));
      }
      params.data.xs = xs;
      params.data.columns = dataColumns;
      params.axis.x.tick = { fit: false };
      if (numSeries === 1) params.legend = { show: false };
      params.tooltip.format = {
        title: () => fullAggName,
        name: () => "",
        value: (_a: unknown, _b: unknown, _c: unknown, _d: unknown, e: any[]) => {
          const { name: series, value: y, x } = e[0];
          return formatter(scatterData.t[series][x][y]);
        },
      };
    } else {
      params.axis.x.type = "category";
      params.axis.y.tick.format ??= (v: any) => formatter(v);
      params.tooltip.format = { value: (v: any) => formatter(v) };

      if (horizontal) {
        let categories = columns.map((c) => c.shift());
        if (categories.length === 1 && categories[0] === fullAggName) categories = [""];
        params.axis.x.categories = categories;
        if (headers.length === 1 && headers[0] === "") headers = [fullAggName];
        columns.unshift(headers);
        params.data.rows = columns;
      } else {
        params.axis.x.categories = headers;
        params.data.columns = columns;
      }
    }

    if (stacked) {
      params.data.groups = [(horizontal ? colKeys : rowKeys).map((x) => x.join("-"))];
    }

    const renderArea = $("<div>", { style: "display:none;" }).appendTo($("body"));
    const result = $("<div>").appendTo(renderArea);
    params.bindto = result[0];
    c3.generate(params);
    result.detach();
    renderArea.remove();
    return $("<div>").append(title, result);
  };

$.pivotUtilities.c3_renderers = {
  "Horizontal Bar Chart": makeC3Chart({ type: "bar", horizontal: true }),
  "Horizontal Stacked Bar Chart": makeC3Chart({
    type: "bar",
    stacked: true,
    horizontal: true,
  }),
  "Bar Chart": makeC3Chart({ type: "bar" }),
  "Stacked Bar Chart": makeC3Chart({ type: "bar", stacked: true }),
  "Line Chart": makeC3Chart(),
  "Area Chart": makeC3Chart({ type: "area", stacked: true }),
  "Scatter Chart": makeC3Chart({ type: "scatter" }),
};
