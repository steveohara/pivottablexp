import $ from "jquery";
import { aggregatorTemplates, aggregators } from "./aggregators";
import { derivers } from "./derivers";
import { locales } from "./locales";
import { PivotData } from "./pivotdata";
import { renderers } from "./renderers";
import { clearSavedState, extractState, loadState, saveState } from "./state";
import { pivotTableRenderer } from "./table_renderer";
import type { PivotOptions } from "./types";
import { naturalSort, numberFormat, sortAs } from "./utils";
import "./ui";

// expose these to the outside world
$.pivotUtilities = {
  aggregatorTemplates,
  aggregators,
  renderers,
  derivers,
  locales,
  naturalSort,
  numberFormat,
  sortAs,
  PivotData,
  extractState,
  loadState,
  saveState,
  clearSavedState,
};

/**
 * Pivot Table core: create PivotData object and call Renderer on it
 */
$.fn.pivot = function (this: JQuery, input, inputOpts, locale = "en") {
  if (locales[locale] == null) locale = "en";
  const defaults: PivotOptions = {
    cols: [],
    rows: [],
    vals: [],
    rowOrder: "key_a_to_z",
    colOrder: "key_a_to_z",
    dataClass: PivotData,
    filter: () => true,
    aggregator: aggregatorTemplates.count()(),
    aggregatorName: "Count",
    sorters: {},
    derivedAttributes: {},
    renderer: pivotTableRenderer,
  };

  const localeStrings = $.extend(true, {}, locales.en.localeStrings, locales[locale].localeStrings);
  const localeDefaults = { rendererOptions: { localeStrings }, localeStrings };

  // the defaults make every option present
  const opts = $.extend(
    true,
    {},
    localeDefaults,
    $.extend({}, defaults, inputOpts),
  ) as Required<PivotOptions>;

  let result: HTMLElement | JQuery;
  try {
    const pivotData = new opts.dataClass(input, opts);
    try {
      result = opts.renderer(pivotData, opts.rendererOptions);
    } catch (e) {
      console.error(e instanceof Error ? e.stack : e);
      result = $("<span>").html(opts.localeStrings.renderError as string);
    }
  } catch (e) {
    console.error(e instanceof Error ? e.stack : e);
    result = $("<span>").html(opts.localeStrings.computeError as string);
  }

  const x = this[0];
  while (x.hasChildNodes()) x.removeChild(x.lastChild as ChildNode);
  return this.append(result);
};

export { PivotData };
export {
  aggregatorTemplates,
  aggregators,
  clearSavedState,
  derivers,
  extractState,
  loadState,
  locales,
  naturalSort,
  numberFormat,
  renderers,
  saveState,
  sortAs,
};
export type * from "./types";
