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
  apply: "Apply",
  cancel: "Cancel",
  totals: "Totals", // for table renderer
  vs: "vs", // for gchart renderer
  by: "by", // for gchart renderer
};

/** The built-in locale is English, others are added by the pivottablexp.xx.js files */
export const locales: Record<string, Locale> = {
  en: { aggregators, renderers, localeStrings: enLocaleStrings },
};
