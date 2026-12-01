import $ from "jquery";
import type { Value } from "./types";

$.pivotUtilities.export_renderers = {
  "TSV Export"(pivotData) {
    const rowKeys = pivotData.getRowKeys();
    if (rowKeys.length === 0) rowKeys.push([]);
    const colKeys = pivotData.getColKeys();
    if (colKeys.length === 0) colKeys.push([]);
    const { rowAttrs } = pivotData;

    const result: Value[][] = [];

    // the header
    const header: Value[] = [...rowAttrs];
    if (colKeys.length === 1 && colKeys[0].length === 0) {
      header.push(pivotData.aggregatorName);
    } else {
      for (const colKey of colKeys) header.push(colKey.join("-"));
    }
    result.push(header);

    // one line per row
    for (const rowKey of rowKeys) {
      const row: Value[] = [...rowKey];
      for (const colKey of colKeys) {
        const agg = pivotData.getAggregator(rowKey, colKey);
        row.push(agg.value() != null ? agg.value() : "");
      }
      result.push(row);
    }

    const text = result.map((r) => r.join("\t") + "\n").join("");

    return $("<textarea>")
      .text(text)
      .css({
        width: ($(window).width() as number) / 2 + "px",
        height: ($(window).height() as number) / 2 + "px",
      });
  },
};
