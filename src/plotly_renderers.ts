/* eslint-disable @typescript-eslint/no-explicit-any */
import $ from "jquery";
import Plotly from "plotly.js";
import type { Renderer, RendererOptions } from "./types";

const makePlotlyChart =
  (
    traceOptions: Record<string, any> = {},
    layoutOptions: Record<string, any> = {},
    transpose = false,
  ): Renderer =>
  (pivotData, inputOpts?: RendererOptions) => {
    const defaults = {
      localeStrings: { vs: "vs", by: "by" },
      plotly: {},
      plotlyConfig: {},
    };

    const opts = $.extend(true, {}, defaults, inputOpts);

    const rowKeys = pivotData.getRowKeys();
    const colKeys = pivotData.getColKeys();
    const traceKeys = transpose ? colKeys : rowKeys;
    if (traceKeys.length === 0) traceKeys.push([]);
    const datumKeys = transpose ? rowKeys : colKeys;
    if (datumKeys.length === 0) datumKeys.push([]);

    let fullAggName = pivotData.aggregatorName;
    if (pivotData.valAttrs.length) {
      fullAggName += `(${pivotData.valAttrs.join(", ")})`;
    }

    const data = traceKeys.map((traceKey) => {
      const values: (number | null)[] = [];
      const labels: string[] = [];
      for (const datumKey of datumKeys) {
        const val = parseFloat(
          pivotData
            .getAggregator(transpose ? datumKey : traceKey, transpose ? traceKey : datumKey)
            .value(),
        );
        values.push(isFinite(val) ? val : null);
        labels.push(datumKey.join("-") || " ");
      }

      const trace: Record<string, any> = {
        name: traceKey.join("-") || fullAggName,
      };
      if (traceOptions.type === "pie") {
        trace.values = values;
        trace.labels = labels.length > 1 ? labels : [fullAggName];
      } else {
        trace.x = transpose ? values : labels;
        trace.y = transpose ? labels : values;
      }
      return $.extend(trace, traceOptions);
    });

    let hAxisTitle: string;
    let groupByTitle: string;
    if (transpose) {
      hAxisTitle = pivotData.rowAttrs.join("-");
      groupByTitle = pivotData.colAttrs.join("-");
    } else {
      hAxisTitle = pivotData.colAttrs.join("-");
      groupByTitle = pivotData.rowAttrs.join("-");
    }
    let titleText = fullAggName;
    if (hAxisTitle !== "") titleText += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
    if (groupByTitle !== "") titleText += ` ${opts.localeStrings.by} ${groupByTitle}`;

    const layout: Record<string, any> = {
      title: titleText,
      hovermode: "closest",
      width: window.innerWidth / 1.4,
      height: window.innerHeight / 1.4 - 50,
    };

    if (traceOptions.type === "pie") {
      const columns = Math.ceil(Math.sqrt(data.length));
      const rows = Math.ceil(data.length / columns);
      layout.grid = { columns, rows };
      data.forEach((d, i) => {
        d.domain = {
          row: Math.floor(i / columns),
          column: i - columns * Math.floor(i / columns),
        };
        if (data.length > 1) d.title = d.name;
      });
      if (data[0].labels.length === 1) layout.showlegend = false;
    } else {
      layout.xaxis = {
        title: transpose ? fullAggName : null,
        automargin: true,
      };
      layout.yaxis = {
        title: transpose ? null : fullAggName,
        automargin: true,
      };
    }

    const result = $("<div>").appendTo($("body"));
    Plotly.newPlot(
      result[0],
      data,
      $.extend(layout, layoutOptions, opts.plotly),
      opts.plotlyConfig,
    );
    return result.detach();
  };

const makePlotlyScatterChart = (): Renderer => (pivotData, inputOpts?: RendererOptions) => {
  const defaults = {
    localeStrings: { vs: "vs", by: "by" },
    plotly: {},
    plotlyConfig: {},
  };

  const opts = $.extend(true, {}, defaults, inputOpts);

  const rowKeys = pivotData.getRowKeys();
  if (rowKeys.length === 0) rowKeys.push([]);
  const colKeys = pivotData.getColKeys();
  if (colKeys.length === 0) colKeys.push([]);

  const data: {
    x: string[];
    y: string[];
    text: unknown[];
    type: string;
    mode: string;
  } = {
    x: [],
    y: [],
    text: [],
    type: "scatter",
    mode: "markers",
  };

  for (const rowKey of rowKeys) {
    for (const colKey of colKeys) {
      const v = pivotData.getAggregator(rowKey, colKey).value();
      if (v != null) {
        data.x.push(colKey.join("-"));
        data.y.push(rowKey.join("-"));
        data.text.push(v);
      }
    }
  }

  const layout = {
    title: pivotData.rowAttrs.join("-") + " vs " + pivotData.colAttrs.join("-"),
    hovermode: "closest",
    xaxis: { title: pivotData.colAttrs.join("-"), automargin: true },
    yaxis: { title: pivotData.rowAttrs.join("-"), automargin: true },
    width: window.innerWidth / 1.5,
    height: window.innerHeight / 1.4 - 50,
  };

  const renderArea = $("<div>", { style: "display:none;" }).appendTo($("body"));
  const result = $("<div>").appendTo(renderArea);
  Plotly.newPlot(result[0], [data], $.extend(layout, opts.plotly), opts.plotlyConfig);
  result.detach();
  renderArea.remove();
  return result;
};

$.pivotUtilities.plotly_renderers = {
  "Horizontal Bar Chart": makePlotlyChart(
    { type: "bar", orientation: "h" },
    { barmode: "group" },
    true,
  ),
  "Horizontal Stacked Bar Chart": makePlotlyChart(
    { type: "bar", orientation: "h" },
    { barmode: "relative" },
    true,
  ),
  "Bar Chart": makePlotlyChart({ type: "bar" }, { barmode: "group" }),
  "Stacked Bar Chart": makePlotlyChart({ type: "bar" }, { barmode: "relative" }),
  "Line Chart": makePlotlyChart(),
  "Area Chart": makePlotlyChart({ stackgroup: 1 }),
  "Scatter Chart": makePlotlyScatterChart(),
  "Multiple Pie Chart": makePlotlyChart(
    { type: "pie", scalegroup: 1, hoverinfo: "label+value", textinfo: "none" },
    {},
    true,
  ),
};
