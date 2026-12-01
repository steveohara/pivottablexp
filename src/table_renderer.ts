import $ from "jquery";
import type { PivotData } from "./pivotdata";
import type { Key, LocaleStrings, RendererOptions, Value } from "./types";

export type ClickCallback = (
  e: MouseEvent,
  value: Value,
  filters: Record<string, Value>,
  pivotData: PivotData,
) => void;

export interface TableRendererOptions {
  table?: {
    clickCallback?: ClickCallback | null;
    rowTotals?: boolean;
    colTotals?: boolean;
  };
  localeStrings?: Partial<LocaleStrings>;
}

/**
 * The number of rows (or columns) that the header cell at keys[i][j] spans,
 * or -1 if it is covered by the cell before it
 */
function spanSize(keys: Key[], i: number, j: number): number {
  if (i !== 0) {
    let noDraw = true;
    for (let x = 0; x <= j; x++) {
      if (keys[i - 1][x] !== keys[i][x]) noDraw = false;
    }
    if (noDraw) return -1; // do not draw cell
  }
  let len = 0;
  while (i + len < keys.length) {
    let stop = false;
    for (let x = 0; x <= j; x++) {
      if (keys[i][x] !== keys[i + len][x]) stop = true;
    }
    if (stop) break;
    len++;
  }
  return len;
}

/** Default Renderer for hierarchical table layout */
export function pivotTableRenderer(
  pivotData: PivotData,
  inputOpts?: RendererOptions,
): HTMLTableElement {
  const defaults = {
    table: { clickCallback: null, rowTotals: true, colTotals: true },
    localeStrings: { totals: "Totals" },
  };
  const opts: TableRendererOptions = $.extend(true, {}, defaults, inputOpts);
  const { clickCallback, rowTotals, colTotals } = opts.table ?? {};
  const totalsLabel = opts.localeStrings?.totals ?? "";

  const { colAttrs, rowAttrs } = pivotData;
  const rowKeys = pivotData.getRowKeys();
  const colKeys = pivotData.getColKeys();

  // The attributes of a cell are worked out when it is clicked, not for every cell of the table.
  // A handler on each cell, not one on the table, so that the cell is the event's currentTarget as before.
  const getClickHandler = clickCallback
    ? (value: Value, rowValues: Key, colValues: Key) => (e: MouseEvent) => {
        const filters: Record<string, Value> = {};
        colAttrs.forEach((attr, i) => {
          if (colValues[i] != null) filters[attr] = colValues[i];
        });
        rowAttrs.forEach((attr, i) => {
          if (rowValues[i] != null) filters[attr] = rowValues[i];
        });
        clickCallback(e, value, filters, pivotData);
      }
    : null;

  const createCell = (tag: "th" | "td", className: string): HTMLTableCellElement => {
    const cell = document.createElement(tag);
    cell.className = className;
    return cell;
  };

  /** A cell showing the value of an aggregator */
  const valueCell = (className: string, rowKey: Key, colKey: Key): HTMLTableCellElement => {
    const aggregator = pivotData.getAggregator(rowKey, colKey);
    const val = aggregator.value();
    const td = createCell("td", className);
    td.textContent = aggregator.format(val);
    td.setAttribute("data-value", val);
    if (getClickHandler) td.onclick = getClickHandler(val, rowKey, colKey);
    return td;
  };

  // now actually build the output
  const result = document.createElement("table");
  result.className = "pvtTable";

  // the first few rows are for col headers
  const thead = document.createElement("thead");
  colAttrs.forEach((c, j) => {
    const tr = document.createElement("tr");
    if (j === 0 && rowAttrs.length !== 0) {
      const th = document.createElement("th");
      th.setAttribute("colspan", String(rowAttrs.length));
      th.setAttribute("rowspan", String(colAttrs.length));
      tr.appendChild(th);
    }
    const axisLabel = createCell("th", "pvtAxisLabel");
    axisLabel.textContent = c;
    tr.appendChild(axisLabel);
    colKeys.forEach((colKey, i) => {
      const x = spanSize(colKeys, i, j);
      if (x === -1) return;
      // the lowest level of headers is one cell for each column, which is where a filter is put (see ui.ts)
      const th = createCell(
        "th",
        j === colAttrs.length - 1 ? "pvtColLabel pvtColLeaf" : "pvtColLabel",
      );
      th.textContent = colKey[j];
      th.setAttribute("colspan", String(x));
      if (j === colAttrs.length - 1 && rowAttrs.length !== 0) {
        th.setAttribute("rowspan", "2");
      }
      tr.appendChild(th);
    });
    if (j === 0 && rowTotals) {
      const th = createCell("th", "pvtTotalLabel pvtRowTotalLabel");
      th.innerHTML = totalsLabel;
      th.setAttribute("rowspan", String(colAttrs.length + (rowAttrs.length === 0 ? 0 : 1)));
      tr.appendChild(th);
    }
    thead.appendChild(tr);
  });

  // then a row for row header headers
  if (rowAttrs.length !== 0) {
    const tr = document.createElement("tr");
    rowAttrs.forEach((r) => {
      const th = createCell("th", "pvtAxisLabel");
      th.textContent = r;
      tr.appendChild(th);
    });
    const th = document.createElement("th");
    if (colAttrs.length === 0) {
      th.className = "pvtTotalLabel pvtRowTotalLabel";
      th.innerHTML = totalsLabel;
    }
    tr.appendChild(th);
    thead.appendChild(tr);
  }
  result.appendChild(thead);

  // now the actual data rows, with their row headers and totals
  const tbody = document.createElement("tbody");
  rowKeys.forEach((rowKey, i) => {
    const tr = document.createElement("tr");
    rowKey.forEach((txt, j) => {
      const x = spanSize(rowKeys, i, j);
      if (x === -1) return;
      const th = createCell("th", "pvtRowLabel");
      th.textContent = txt;
      th.setAttribute("rowspan", String(x));
      if (j === rowAttrs.length - 1 && colAttrs.length !== 0) {
        th.setAttribute("colspan", "2");
      }
      tr.appendChild(th);
    });
    colKeys.forEach((colKey, j) => {
      // this is the tight loop
      tr.appendChild(valueCell(`pvtVal row${i} col${j}`, rowKey, colKey));
    });

    if (rowTotals || colAttrs.length === 0) {
      const td = valueCell("pvtTotal rowTotal", rowKey, []);
      td.setAttribute("data-for", "row" + i);
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  });

  // finally, the row for col totals, and a grand total
  if (colTotals || rowAttrs.length === 0) {
    const tr = document.createElement("tr");
    const th = createCell("th", "pvtTotalLabel pvtColTotalLabel");
    th.innerHTML = totalsLabel;
    th.setAttribute("colspan", String(rowAttrs.length + (colAttrs.length === 0 ? 0 : 1)));
    tr.appendChild(th);
    colKeys.forEach((colKey, j) => {
      const td = valueCell("pvtTotal colTotal", [], colKey);
      td.setAttribute("data-for", "col" + j);
      tr.appendChild(td);
    });
    if (rowTotals || colAttrs.length === 0) {
      tr.appendChild(valueCell("pvtGrandTotal", [], []));
    }
    tbody.appendChild(tr);
  }
  result.appendChild(tbody);

  // squirrel this away for later
  result.setAttribute("data-numrows", String(rowKeys.length));
  result.setAttribute("data-numcols", String(colKeys.length));

  return result;
}
