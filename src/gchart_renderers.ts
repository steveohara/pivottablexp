/* eslint-disable @typescript-eslint/no-explicit-any */
import $ from "jquery";
import type { Renderer, RendererOptions } from "./types";
import { isNumeric } from "./utils";

const makeGoogleChart =
  (chartType: string, extraOptions?: Record<string, any>): Renderer =>
  (pivotData, inputOpts?: RendererOptions) => {
    const defaults = {
      localeStrings: { vs: "vs", by: "by" },
      gchart: {} as Record<string, any>,
    };

    const opts = $.extend(true, {}, defaults, inputOpts);
    opts.gchart.width ??= window.innerWidth / 1.4;
    opts.gchart.height ??= window.innerHeight / 1.4;

    const rowKeys = pivotData.getRowKeys();
    if (rowKeys.length === 0) rowKeys.push([]);
    const colKeys = pivotData.getColKeys();
    if (colKeys.length === 0) colKeys.push([]);
    let fullAggName = pivotData.aggregatorName;
    if (pivotData.valAttrs.length) {
      fullAggName += `(${pivotData.valAttrs.join(", ")})`;
    }
    const headers = rowKeys.map((h) => h.join("-"));
    headers.unshift("");

    let numCharsInHAxis = 0;
    let dataArray: any[][];
    let dataTable: any;
    let hAxisTitle: string;
    let vAxisTitle: string;
    let title: string;

    if (chartType === "ScatterChart") {
      dataArray = [];
      for (const y in pivotData.tree) {
        const tree2 = pivotData.tree[y];
        for (const x in tree2) {
          const agg = tree2[x];
          dataArray.push([
            parseFloat(x),
            parseFloat(y),
            fullAggName + ": \n" + agg.format(agg.value()),
          ]);
        }
      }
      dataTable = new google.visualization.DataTable();
      dataTable.addColumn("number", pivotData.colAttrs.join("-"));
      dataTable.addColumn("number", pivotData.rowAttrs.join("-"));
      dataTable.addColumn({ type: "string", role: "tooltip" });
      dataTable.addRows(dataArray);
      hAxisTitle = pivotData.colAttrs.join("-");
      vAxisTitle = pivotData.rowAttrs.join("-");
      title = "";
    } else {
      dataArray = [headers];
      for (const colKey of colKeys) {
        const row: any[] = [colKey.join("-")];
        numCharsInHAxis += row[0].length;
        for (const rowKey of rowKeys) {
          const agg = pivotData.getAggregator(rowKey, colKey);
          const val = agg.value();
          if (val == null) {
            row.push(null);
          } else if (isNumeric(val)) {
            row.push(val < 1 ? parseFloat(val.toPrecision(3)) : parseFloat(val.toFixed(3)));
          } else {
            row.push(val);
          }
        }
        dataArray.push(row);
      }

      dataTable = google.visualization.arrayToDataTable(dataArray);

      title = vAxisTitle = fullAggName;
      hAxisTitle = pivotData.colAttrs.join("-");
      if (hAxisTitle !== "") title += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
      const groupByTitle = pivotData.rowAttrs.join("-");
      if (groupByTitle !== "") title += ` ${opts.localeStrings.by} ${groupByTitle}`;
    }

    let options: Record<string, any> = {
      title,
      hAxis: { title: hAxisTitle, slantedText: numCharsInHAxis > 50 },
      vAxis: { title: vAxisTitle },
      tooltip: { textStyle: { fontName: "Arial", fontSize: 12 } },
    };

    if (chartType === "ColumnChart") {
      options.vAxis.minValue = 0;
    }

    if (chartType === "ScatterChart") {
      options.legend = { position: "none" };
      options.chartArea = { width: "80%", height: "80%" };
    } else if (dataArray[0].length === 2 && dataArray[0][1] === "") {
      options.legend = { position: "none" };
    }

    options = $.extend(true, {}, options, opts.gchart, extraOptions);

    const result = $("<div>").css({ width: "100%", height: "100%" });
    const wrapper = new google.visualization.ChartWrapper({
      dataTable,
      chartType,
      options,
    });
    wrapper.draw(result[0]);
    result.on("dblclick", () => {
      const editor = new google.visualization.ChartEditor();
      google.visualization.events.addListener(editor, "ok", () =>
        editor.getChartWrapper().draw(result[0]),
      );
      editor.openDialog(wrapper);
    });
    return result;
  };

$.pivotUtilities.gchart_renderers = {
  "Line Chart": makeGoogleChart("LineChart"),
  "Bar Chart": makeGoogleChart("ColumnChart"),
  "Stacked Bar Chart": makeGoogleChart("ColumnChart", { isStacked: true }),
  "Area Chart": makeGoogleChart("AreaChart", { isStacked: true }),
  "Scatter Chart": makeGoogleChart("ScatterChart"),
};
