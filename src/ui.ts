import $ from "jquery";
import { locales } from "./locales";
import { PivotData } from "./pivotdata";
import { loadState, saveState } from "./state";
import type {
  LocaleStrings,
  Order,
  PivotInput,
  PivotOptions,
  PivotRecord,
  PivotUIOptions,
  Value,
} from "./types";
import { getSort, naturalSort } from "./utils";

/** The options of pivotUI once the defaults have been applied */
type ResolvedOptions = Required<Omit<PivotUIOptions, "localeStrings">> & {
  localeStrings: LocaleStrings;
};

/** How many times each value of each attribute occurs in the data */
type AttrValues = Record<string, Record<string, number>>;

/** What the filter boxes of the attributes need to know about their surroundings */
interface FilterBoxContext {
  opts: ResolvedOptions;
  attrValues: AttrValues;
  refresh: () => void;
}

const ordering: Record<Order, { rowSymbol: string; colSymbol: string; next: Order }> = {
  key_a_to_z: {
    rowSymbol: "&varr;",
    colSymbol: "&harr;",
    next: "value_a_to_z",
  },
  value_a_to_z: {
    rowSymbol: "&darr;",
    colSymbol: "&rarr;",
    next: "value_z_to_a",
  },
  value_z_to_a: {
    rowSymbol: "&uarr;",
    colSymbol: "&larr;",
    next: "key_a_to_z",
  },
};

function logError(e: unknown): void {
  console.error(e instanceof Error ? e.stack : e);
}

/**
 * Builds the predicate behind the search box of a filter box. The search text is either
 * a substring, a comparison (>, >=, <, <=) using the sorter of the attribute, or a regex (~)
 */
function buildSearchPredicate(search: string, sorter: (a: Value, b: Value) => number) {
  const compare = (prefix: string, accepted: number[]) => (v: string) => {
    const realFilter = search.substring(prefix.length).trim();
    if (realFilter.length === 0) return true;
    return accepted.includes(Math.sign(sorter(v.toLowerCase(), realFilter)));
  };
  if (search.indexOf(">=") === 0) return compare(">=", [1, 0]);
  if (search.indexOf("<=") === 0) return compare("<=", [-1, 0]);
  if (search.indexOf(">") === 0) return compare(">", [1]);
  if (search.indexOf("<") === 0) return compare("<", [-1]);
  if (search.indexOf("~") === 0) {
    return (v: string) => {
      if (search.substring(1).trim().length === 0) return true;
      return v.toLowerCase().match(search.substring(1)) != null;
    };
  }
  return (v: string) => v.toLowerCase().indexOf(search) !== -1;
}

/** A filter box that is open. Escape cancels the newest one. */
interface OpenBox {
  cancel: () => void;
  /** false once the interface it belonged to has been replaced */
  isAttached: () => boolean;
}

const openBoxes: OpenBox[] = [];
let listeningForEscape = false;

const isEscape = (e: { key?: string; keyCode?: number }) =>
  e.key === "Escape" || e.key === "Esc" || e.keyCode === 27;
const isEnter = (e: { key?: string; keyCode?: number }) => e.key === "Enter" || e.keyCode === 13;
const isActivation = (e: { key?: string; keyCode?: number }) =>
  isEnter(e) || e.key === " " || e.key === "Spacebar" || e.keyCode === 32;

/** One listener for the whole page: it works wherever the focus is, and closes the newest box first */
function listenForEscape(): void {
  if (listeningForEscape || typeof document === "undefined") return;
  listeningForEscape = true;
  document.addEventListener("keydown", (e) => {
    while (openBoxes.length && !openBoxes[openBoxes.length - 1].isAttached()) openBoxes.pop();
    if (!openBoxes.length || e.defaultPrevented || !isEscape(e)) return;
    e.preventDefault();
    openBoxes[openBoxes.length - 1].cancel();
  });
}

/** Creates the draggable item of an attribute, and its (hidden) filter box */
function createAttribute(attr: string, index: number, ctx: FilterBoxContext) {
  const { opts, attrValues, refresh } = ctx;
  const values = Object.keys(attrValues[attr]);
  let hasExcludedItem = false;
  const valueList = $("<div>").addClass("pvtFilterBox").hide();

  valueList.append(
    $("<h4>").append(
      $("<span>").text(attr),
      $("<span>").addClass("count").text(`(${values.length})`),
    ),
  );

  if (values.length > opts.menuLimit) {
    valueList.append($("<p>").html(opts.localeStrings.tooMany));
  } else {
    if (values.length > 5) {
      const controls = $("<p>").appendTo(valueList);
      const sorter = getSort(opts.sorters, attr);
      $("<input>", { type: "text" })
        .appendTo(controls)
        .attr({
          placeholder: opts.localeStrings.filterResults,
          class: "pvtSearch",
        })
        .on("keyup", function () {
          const search = String($(this).val()).toLowerCase().trim();
          const accept = buildSearchPredicate(search, sorter);
          valueList.find(".pvtCheckContainer p label span.value").each(function () {
            const item = $(this).parent().parent();
            if (accept($(this).text())) item.show();
            else item.hide();
          });
        });
      controls.append($("<br>"));
      $("<button>", { type: "button" })
        .appendTo(controls)
        .html(opts.localeStrings.selectAll)
        .on("click", () => {
          valueList
            .find("input:visible:not(:checked)")
            .prop("checked", true)
            .toggleClass("changed");
          return false;
        });
      $("<button>", { type: "button" })
        .appendTo(controls)
        .html(opts.localeStrings.selectNone)
        .on("click", () => {
          valueList.find("input:visible:checked").prop("checked", false).toggleClass("changed");
          return false;
        });
    }

    const checkContainer = $("<div>").addClass("pvtCheckContainer").appendTo(valueList);

    for (const value of values.sort(getSort(opts.sorters, attr))) {
      const valueCount = attrValues[attr][value];
      const filterItem = $("<label>");
      let filterItemExcluded = false;
      if (opts.inclusions[attr]) {
        filterItemExcluded = !opts.inclusions[attr].includes(value);
      } else if (opts.exclusions[attr]) {
        filterItemExcluded = opts.exclusions[attr].includes(value);
      }
      hasExcludedItem ||= filterItemExcluded;
      $("<input>")
        .attr("type", "checkbox")
        .addClass("pvtFilter")
        .prop("checked", !filterItemExcluded)
        .data("filter", [attr, value])
        .appendTo(filterItem)
        .on("change", function () {
          $(this).toggleClass("changed");
        });
      filterItem.append($("<span>").addClass("value").text(value));
      filterItem.append(
        $("<span>")
          .addClass("count")
          .text("(" + valueCount + ")"),
      );
      checkContainer.append($("<p>").append(filterItem));
    }
  }

  const attrElem = $("<li>").addClass(`axis_${index}`);

  const trigger = $("<span>")
    .addClass("pvtTriangle")
    .attr({
      role: "button",
      tabindex: "0",
      "aria-haspopup": "dialog",
      "aria-expanded": "false",
      "aria-label": `${opts.localeStrings.filterResults}: ${attr}`,
    })
    .html(" &#x25BE;");
  valueList.attr({ role: "dialog", "aria-label": attr, tabindex: "-1" });

  const entry: OpenBox = {
    cancel: () => cancelBox(),
    isAttached: () => $.contains(document.documentElement, valueList[0]),
  };

  const closeBox = () => {
    // give the focus back to the arrow, but only if the person was in the box
    const hadFocus = valueList[0].contains(document.activeElement);
    if (
      valueList.find("[type='checkbox']").length >
      valueList.find("[type='checkbox']:checked").length
    ) {
      attrElem.addClass("pvtFilteredAttribute");
    } else {
      attrElem.removeClass("pvtFilteredAttribute");
    }
    valueList.find(".pvtSearch").val("");
    valueList.find(".pvtCheckContainer p").show();
    valueList.hide();
    trigger.attr("aria-expanded", "false");
    const at = openBoxes.indexOf(entry);
    if (at !== -1) openBoxes.splice(at, 1);
    if (hadFocus) trigger[0].focus();
  };

  const applyBox = () => {
    if (valueList.find(".changed").removeClass("changed").length) refresh();
    closeBox();
  };

  const cancelBox = () => {
    valueList.find(".changed:checked").removeClass("changed").prop("checked", false);
    valueList.find(".changed:not(:checked)").removeClass("changed").prop("checked", true);
    closeBox();
  };

  const finalButtons = $("<p>").appendTo(valueList);

  if (values.length <= opts.menuLimit) {
    $("<button>", { type: "button" })
      .text(opts.localeStrings.apply)
      .appendTo(finalButtons)
      .on("click", applyBox);
  }

  $("<button>", { type: "button" })
    .text(opts.localeStrings.cancel)
    .appendTo(finalButtons)
    .on("click", cancelBox);

  // Enter applies, from the search box or a checkbox. On a button it presses that button, as usual.
  valueList.on("keydown", (e) => {
    if (!isEnter(e) || values.length > opts.menuLimit || $(e.target).is("button, textarea, select"))
      return;
    e.preventDefault();
    applyBox();
  });

  const openBox = (fromKeyboard: boolean) => {
    const { left, top } = trigger.position();
    valueList.css({ left: left + 10, top: top + 10 }).show();
    trigger.attr("aria-expanded", "true");
    if (openBoxes.indexOf(entry) === -1) openBoxes.push(entry);
    listenForEscape();
    // with the keyboard the focus goes to the first control; with a pointer it goes to the box itself,
    // so Escape works without a touch screen's on-screen keyboard opening
    const first = fromKeyboard
      ? valueList.find("input.pvtSearch, input.pvtFilter, button").first()
      : valueList;
    first[0]?.focus();
  };

  trigger
    .on("click", () => openBox(false))
    .on("keydown", (e) => {
      if (!isActivation(e)) return;
      e.preventDefault();
      openBox(true);
    });

  attrElem.append(
    $("<span>").addClass("pvtAttr").text(attr).data("attrName", attr).append(trigger),
  );
  if (hasExcludedItem) attrElem.addClass("pvtFilteredAttribute");

  return { attrElem, valueList };
}

/**
 * Pivot Table UI: calls Pivot Table core with options set by user
 */
function pivotUI(
  el: JQuery,
  input: PivotInput,
  inputOpts?: PivotUIOptions,
  overwrite = false,
  locale = "en",
): JQuery {
  if (locales[locale] == null) locale = "en";
  const defaults: PivotUIOptions = {
    derivedAttributes: {},
    aggregators: locales[locale].aggregators,
    renderers: locales[locale].renderers,
    hiddenAttributes: [],
    hiddenFromAggregators: [],
    hiddenFromDragDrop: [],
    menuLimit: 500,
    cols: [],
    rows: [],
    vals: [],
    rowOrder: "key_a_to_z",
    colOrder: "key_a_to_z",
    dataClass: PivotData,
    exclusions: {},
    inclusions: {},
    unusedAttrsVertical: 85,
    autoSortUnusedAttrs: false,
    sortAttributes: false,
    storageKey: null,
    onRefresh: null,
    showUI: true,
    filter: () => true,
    sorters: {},
  };

  const localeStrings = $.extend(true, {}, locales.en.localeStrings, locales[locale].localeStrings);
  const localeDefaults = { rendererOptions: { localeStrings }, localeStrings };

  const existingOpts = el.data("pivotUIOptions") as ResolvedOptions | undefined;
  let opts: ResolvedOptions;
  if (existingOpts == null || overwrite) {
    // state saved by an earlier session (see "storageKey") wins over inputOpts
    const savedState = loadState(inputOpts?.storageKey);
    // the defaults make every option present
    opts = $.extend(
      true,
      {},
      localeDefaults,
      $.extend({}, defaults, inputOpts, savedState),
    ) as ResolvedOptions;
  } else {
    opts = existingOpts;
  }

  try {
    // do a first pass on the data to cache a materialized copy of any
    // function-valued inputs and to compute dimension cardinalities
    const attrValues: AttrValues = {};
    const materializedInput: PivotRecord[] = [];
    let recordsProcessed = 0;
    PivotData.forEachRecord(input, opts.derivedAttributes, (record) => {
      if (!opts.filter(record)) return;
      materializedInput.push(record);
      for (const attr of Object.keys(record)) {
        if (attrValues[attr] == null) {
          attrValues[attr] = {};
          if (recordsProcessed > 0) attrValues[attr]["null"] = recordsProcessed;
        }
      }
      for (const attr in attrValues) {
        const value = record[attr] ?? "null";
        attrValues[attr][value] ??= 0;
        attrValues[attr][value]++;
      }
      recordsProcessed++;
    });

    // start building the output
    const uiTable = $("<table>", { class: "pvtUi" }).attr("cellpadding", 5);

    // renderer control
    const rendererControl = $("<td>").addClass("pvtUiCell");
    const renderer = $("<select>")
      .addClass("pvtRenderer")
      .appendTo(rendererControl)
      .on("change", () => refresh()); // capture reference
    for (const x of Object.keys(opts.renderers)) {
      $("<option>").val(x).html(x).appendTo(renderer);
    }

    // axis list, including the double-click menu
    const unused = $("<td>").addClass("pvtAxisContainer pvtUnused pvtUiCell");
    const shownAttributes = Object.keys(attrValues).filter(
      (a) => !opts.hiddenAttributes.includes(a),
    );
    if (opts.sortAttributes) shownAttributes.sort(naturalSort);
    const shownInAggregators = shownAttributes.filter(
      (c) => !opts.hiddenFromAggregators.includes(c),
    );
    const shownInDragDrop = shownAttributes.filter((c) => !opts.hiddenFromDragDrop.includes(c));

    let unusedAttrsVerticalAutoOverride = false;
    const unusedAttrsVerticalAutoCutoff =
      opts.unusedAttrsVertical === "auto"
        ? 120 /* legacy support */
        : parseInt(String(opts.unusedAttrsVertical));

    if (!isNaN(unusedAttrsVerticalAutoCutoff)) {
      let attrLength = 0;
      for (const a of shownInDragDrop) attrLength += a.length;
      unusedAttrsVerticalAutoOverride = attrLength > unusedAttrsVerticalAutoCutoff;
    }
    const unusedVertical = opts.unusedAttrsVertical === true || unusedAttrsVerticalAutoOverride;
    unused.addClass(unusedVertical ? "pvtVertList" : "pvtHorizList");

    shownInDragDrop.forEach((attr, i) => {
      const { attrElem, valueList } = createAttribute(attr, i, {
        opts,
        attrValues,
        refresh: () => refresh(),
      });
      unused.append(attrElem).append(valueList);
    });

    const tr1 = $("<tr>").appendTo(uiTable);

    // aggregator menu and value area
    const aggregator = $("<select>")
      .addClass("pvtAggregator")
      .on("change", () => refresh()); // capture reference
    for (const x of Object.keys(opts.aggregators)) {
      aggregator.append($("<option>").val(x).html(x));
    }

    const orderArrow = (className: string, order: Order, symbol: "rowSymbol" | "colSymbol") =>
      $("<a>", { role: "button" })
        .addClass(className)
        .data("order", order)
        .html(ordering[order][symbol])
        .on("click", function () {
          const next = ordering[$(this).data("order") as Order].next;
          $(this).data("order", next);
          $(this).html(ordering[next][symbol]);
          refresh();
        });
    const rowOrderArrow = orderArrow("pvtRowOrder", opts.rowOrder, "rowSymbol");
    const colOrderArrow = orderArrow("pvtColOrder", opts.colOrder, "colSymbol");

    $("<td>")
      .addClass("pvtVals pvtUiCell")
      .appendTo(tr1)
      .append(aggregator)
      .append(rowOrderArrow)
      .append(colOrderArrow)
      .append($("<br>"));

    // column axes
    $("<td>").addClass("pvtAxisContainer pvtHorizList pvtCols pvtUiCell").appendTo(tr1);

    const tr2 = $("<tr>").appendTo(uiTable);

    // row axes
    tr2.append($("<td>").addClass("pvtAxisContainer pvtRows pvtUiCell").attr("valign", "top"));

    // the actual pivot table container
    const pivotTable = $("<td>").attr("valign", "top").addClass("pvtRendererArea").appendTo(tr2);

    // finally the renderer dropdown and unused attribs are inserted at the requested location
    if (unusedVertical) {
      uiTable.find("tr:nth-child(1)").prepend(rendererControl);
      uiTable.find("tr:nth-child(2)").prepend(unused);
    } else {
      uiTable.prepend($("<tr>").append(rendererControl).append(unused));
    }

    // render the UI in its default state
    el.empty().append(uiTable);

    // set up the UI initial state as requested by moving elements around
    for (const x of opts.cols) {
      el.find(".pvtCols").append(el.find(`.axis_${shownInDragDrop.indexOf(x)}`));
    }
    for (const x of opts.rows) {
      el.find(".pvtRows").append(el.find(`.axis_${shownInDragDrop.indexOf(x)}`));
    }
    if (opts.aggregatorName != null) el.find(".pvtAggregator").val(opts.aggregatorName);
    if (opts.rendererName != null) el.find(".pvtRenderer").val(opts.rendererName);

    if (!opts.showUI) el.find(".pvtUiCell").hide();

    let initialRender = true;

    // set up for refreshing
    const refreshDelayed = () => {
      const subopts: PivotOptions & { cols: string[]; rows: string[] } = {
        derivedAttributes: opts.derivedAttributes,
        localeStrings: opts.localeStrings,
        rendererOptions: opts.rendererOptions,
        sorters: opts.sorters,
        cols: [],
        rows: [],
        dataClass: opts.dataClass,
      };

      const aggregatorName = aggregator.val() as string;
      let numInputsToProcess = opts.aggregators[aggregatorName]([])().numInputs ?? 0;
      let vals: string[] = [];
      el.find(".pvtRows li span.pvtAttr").each(function () {
        subopts.rows.push($(this).data("attrName"));
      });
      el.find(".pvtCols li span.pvtAttr").each(function () {
        subopts.cols.push($(this).data("attrName"));
      });
      el.find(".pvtVals select.pvtAttrDropdown").each(function () {
        if (numInputsToProcess === 0) {
          $(this).remove();
        } else {
          numInputsToProcess--;
          if ($(this).val() !== "") vals.push($(this).val() as string);
        }
      });

      if (numInputsToProcess !== 0) {
        const pvtVals = el.find(".pvtVals");
        for (let x = 0; x < numInputsToProcess; x++) {
          const newDropdown = $("<select>")
            .addClass("pvtAttrDropdown")
            .append($("<option>"))
            .on("change", () => refresh());
          for (const attr of shownInAggregators) {
            newDropdown.append($("<option>").val(attr).text(attr));
          }
          pvtVals.append(newDropdown);
        }
      }

      if (initialRender) {
        vals = opts.vals;
        el.find(".pvtVals select.pvtAttrDropdown").each(function (i) {
          $(this).val(vals[i]);
        });
        initialRender = false;
      }

      subopts.aggregatorName = aggregatorName;
      subopts.vals = vals;
      subopts.aggregator = opts.aggregators[aggregatorName](vals);
      subopts.renderer = opts.renderers[renderer.val() as string];
      subopts.rowOrder = rowOrderArrow.data("order");
      subopts.colOrder = colOrderArrow.data("order");

      // construct filter here
      const exclusions: Record<string, Value[]> = {};
      el.find("input.pvtFilter")
        .not(":checked")
        .each(function () {
          const [attr, value] = $(this).data("filter") as [string, Value];
          (exclusions[attr] ??= []).push(value);
        });
      // include inclusions when exclusions present
      const inclusions: Record<string, Value[]> = {};
      el.find("input.pvtFilter:checked").each(function () {
        const [attr, value] = $(this).data("filter") as [string, Value];
        if (exclusions[attr] != null) (inclusions[attr] ??= []).push(value);
      });

      subopts.filter = (record) => {
        if (!opts.filter(record)) return false;
        for (const k in exclusions) {
          if (exclusions[k].includes("" + (record[k] ?? "null"))) return false;
        }
        return true;
      };

      pivotTable.pivot(materializedInput, subopts);
      const pivotUIOptions: ResolvedOptions = $.extend({}, opts, {
        cols: subopts.cols,
        rows: subopts.rows,
        colOrder: subopts.colOrder,
        rowOrder: subopts.rowOrder,
        vals,
        exclusions,
        inclusions,
        inclusionsInfo: inclusions, // duplicated for backwards-compatibility
        aggregatorName,
        rendererName: renderer.val() as string,
      });

      el.data("pivotUIOptions", pivotUIOptions);
      saveState(opts.storageKey, pivotUIOptions);

      // if requested make sure unused columns are in alphabetical order
      if (opts.autoSortUnusedAttrs) {
        const unusedAttrsContainer = el.find("td.pvtUnused.pvtAxisContainer");
        const items = unusedAttrsContainer
          .children("li")
          .get()
          .sort((a, b) => naturalSort($(a).text(), $(b).text()));
        unusedAttrsContainer.append(items);
      }

      pivotTable.css("opacity", 1);
      opts.onRefresh?.(pivotUIOptions);
    };

    const refresh = () => {
      pivotTable.css("opacity", 0.5);
      setTimeout(refreshDelayed, 10);
    };

    // the very first refresh will actually display the table
    refresh();

    el.find(".pvtAxisContainer").sortable({
      update: (_e, ui) => {
        if (ui.sender == null) refresh();
      },
      connectWith: el.find(".pvtAxisContainer"),
      items: "li",
      placeholder: "pvtPlaceholder",
    });
  } catch (e) {
    logError(e);
    el.html(opts.localeStrings.uiRenderError);
  }
  return el;
}

$.fn.pivotUI = function (this: JQuery, input, inputOpts, overwrite, locale) {
  return pivotUI(this, input, inputOpts, overwrite, locale);
};
