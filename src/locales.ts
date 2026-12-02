import { aggregators } from "./aggregators";
import { renderers } from "./renderers";
import type { Locale, LocaleStrings } from "./types";

export const enLocaleStrings: LocaleStrings = {
  renderError: "An error occurred rendering the PivotTable results.",
  computeError: "An error occurred computing the PivotTable results.",
  uiRenderError: "An error occurred rendering the PivotTable UI.",
  selectAll: "Select All",
  selectNone: "Select None",
  tooMany: "(too many to list)",
  filterResults: "Filter values",
  expression: "Expression",
  expressionPlaceholder: "e.g. >= 30 and < 50",
  apply: "Apply",
  cancel: "Cancel",
  tipSelectAll: "Tick all the values shown in the list",
  tipSelectNone: "Untick all the values shown in the list",
  tipApply: "Apply the filter and close",
  tipCancel: "Discard the changes and close",
  tipRows: "Rows",
  tipColumns: "Columns",
  tipOrderByName: "sorted by name, A to Z",
  tipOrderByTotalUp: "sorted by total, low to high",
  tipOrderByTotalDown: "sorted by total, high to low",
  tipOrderChange: "Click to change the order",
  tipToggleControls: "Show/hide the controls",
  tipRowTotals: "Show only the rows whose total passes the expression",
  tipColumnFilter: "Show only the rows whose value in this column passes the expression",
  tipExport: "Download the table as it is shown, with the current filters",
  totals: "Totals", // for table renderer
  vs: "vs", // for gchart renderer
  by: "by", // for gchart renderer
};

/** The built-in locale is English, others are added by the pivottablexp.xx.js files */
export const locales: Record<string, Locale> = {
  en: { aggregators, renderers, localeStrings: enLocaleStrings },
};
