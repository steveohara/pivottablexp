import $ from "jquery";
import { parseExpression, type ValuePredicate } from "./expression";
import { locales } from "./locales";
import { flatten, PivotData } from "./pivotdata";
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
import { dictionary, getSort, naturalSort } from "./utils";

/** The options of pivotUI once the defaults have been applied */
type ResolvedOptions = Required<Omit<PivotUIOptions, "localeStrings">> & {
  localeStrings: LocaleStrings;
};

/** How many times each value of each attribute occurs in the data */
type AttrValues = Record<string, Record<string, number>>;

/** The filter expression applied to an attribute: what was typed, and the test it makes */
interface AppliedExpression {
  text: string;
  test: ValuePredicate;
}

/** What the filter boxes of the attributes need to know about their surroundings */
interface FilterBoxContext {
  opts: ResolvedOptions;
  attrValues: AttrValues;
  /** The expressions in force, by attribute. A filter box changes its own entry. */
  expressions: Map<string, AppliedExpression>;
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

/**
 * Reads the "expressions" option. What cannot be used (not text, an attribute the data does not have,
 * an expression that does not parse) is reported to the console and left out, so a bad stored
 * state never stops the table from showing.
 */
function readExpressions(opts: ResolvedOptions, attrValues: AttrValues) {
  const applied = new Map<string, AppliedExpression>();
  const given: unknown = opts.expressions;
  if (given == null || typeof given !== "object") return applied;
  for (const [attr, text] of Object.entries(given)) {
    if (typeof text !== "string" || text.trim() === "") continue;
    if (!Object.prototype.hasOwnProperty.call(attrValues, attr)) continue;
    try {
      const test = parseExpression(text, getSort(opts.sorters, attr));
      if (test) applied.set(attr, { text: text.trim(), test });
    } catch (e) {
      console.error(`Ignoring the filter expression of "${attr}": ${(e as Error).message}`);
    }
  }
  return applied;
}

/**
 * Reads the "rowTotalsExpression" option. Text that is not an expression is reported to the console
 * and left out, so a bad stored state never stops the table from showing.
 */
function readRowTotals(opts: ResolvedOptions): AppliedExpression | null {
  const text = typeof opts.rowTotalsExpression === "string" ? opts.rowTotalsExpression.trim() : "";
  if (text === "") return null;
  try {
    const test = parseExpression(text);
    return test ? { text, test } : null;
  } catch (e) {
    console.error(`Ignoring the filter expression of the Totals column: ${(e as Error).message}`);
    return null;
  }
}

/** A filter box that is open. Escape cancels the newest one, and a click outside cancels them all. */
interface OpenBox {
  cancel: () => void;
  /** Cancels because the person clicked elsewhere, so the focus is left where the click put it */
  dismiss: () => void;
  /** Whether a click on this element is a click on the box (or on the arrow that opened it) */
  owns: (target: Node) => boolean;
  /** false once the interface it belonged to has been replaced */
  isAttached: () => boolean;
}

const openBoxes: OpenBox[] = [];
let listeningForDismissal = false;

const isEscape = (e: { key?: string; keyCode?: number }) =>
  e.key === "Escape" || e.key === "Esc" || e.keyCode === 27;
const isEnter = (e: { key?: string; keyCode?: number }) => e.key === "Enter" || e.keyCode === 13;
const isActivation = (e: { key?: string; keyCode?: number }) =>
  isEnter(e) || e.key === " " || e.key === "Spacebar" || e.keyCode === 32;

/**
 * Two listeners for the whole page, so that they work wherever the focus or the pointer is. Escape
 * closes the newest box first. A press outside every open box (and the arrows that opened them)
 * closes them all, undoing what was not applied, as Escape does.
 */
function listenForDismissal(): void {
  if (listeningForDismissal || typeof document === "undefined") return;
  listeningForDismissal = true;
  const forgetReplaced = () => {
    for (let i = openBoxes.length - 1; i >= 0; i--) {
      if (!openBoxes[i].isAttached()) openBoxes.splice(i, 1);
    }
  };
  document.addEventListener("keydown", (e) => {
    forgetReplaced();
    if (!openBoxes.length || e.defaultPrevented || !isEscape(e)) return;
    e.preventDefault();
    openBoxes[openBoxes.length - 1].cancel();
  });
  // pointerdown covers a mouse, a pen and a finger, and the capture phase means a page that stops
  // the event from travelling cannot leave a box open
  document.addEventListener(
    "pointerdown",
    (e) => {
      if (e.button > 0) return; // a right or middle click is not a way of leaving the box
      forgetReplaced();
      const target = e.target instanceof Node ? e.target : null;
      for (const box of [...openBoxes]) {
        if (!target || !box.owns(target)) box.dismiss();
      }
    },
    true,
  );
}

/**
 * Where to put an absolutely positioned box so that it sits just below and right of the trigger.
 * `trigger.position()` is not used: browsers count a static table cell as the offset parent of the
 * trigger, so it measures from the cell, while the box is placed from its own positioned ancestor
 * (usually the page). Both ends are measured on the page instead.
 */
function boxPosition(box: JQuery, trigger: JQuery, gap = 10): { left: number; top: number } {
  const at = trigger.offset() ?? { left: 0, top: 0 };
  const parent = box.offsetParent();
  let originLeft = 0;
  let originTop = 0;
  // the page itself (html) is the containing block when nothing is positioned
  if (!parent.is("html")) {
    const parentAt = parent.offset() ?? { left: 0, top: 0 };
    // absolute positions start inside the border of the containing block, and move with its scroll
    originLeft = parentAt.left + (parseFloat(parent.css("border-left-width")) || 0);
    originTop = parentAt.top + (parseFloat(parent.css("border-top-width")) || 0);
    originLeft -= parent.scrollLeft() ?? 0;
    originTop -= parent.scrollTop() ?? 0;
  }
  return { left: at.left - originLeft + gap, top: at.top - originTop + gap };
}

/** Creates the draggable item of an attribute, and its (hidden) filter box */
function createAttribute(attr: string, index: number, ctx: FilterBoxContext) {
  const { opts, attrValues, expressions, refresh } = ctx;
  const values = Object.keys(attrValues[attr]);
  let hasExcludedItem = expressions.has(attr);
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
        .addClass("pvtSelectionButton")
        .attr("title", opts.localeStrings.tipSelectAll)
        .html(opts.localeStrings.selectAll)
        .on("click", () => {
          valueList
            .find("input.pvtFilter:visible:not(:checked)")
            .prop("checked", true)
            .toggleClass("changed");
          return false;
        });
      $("<button>", { type: "button" })
        .appendTo(controls)
        .addClass("pvtSelectionButton")
        .attr("title", opts.localeStrings.tipSelectNone)
        .html(opts.localeStrings.selectNone)
        .on("click", () => {
          valueList
            .find("input.pvtFilter:visible:checked")
            .prop("checked", false)
            .toggleClass("changed");
          return false;
        });
    }

    const checkContainer = $("<div>").addClass("pvtCheckContainer").appendTo(valueList);

    // as sets, because each of the values listed is looked up in them
    const included = opts.inclusions[attr] ? new Set(opts.inclusions[attr]) : null;
    const excluded = opts.exclusions[attr] ? new Set(opts.exclusions[attr]) : null;

    for (const value of values.sort(getSort(opts.sorters, attr))) {
      const valueCount = attrValues[attr][value];
      const filterItem = $("<label>");
      let filterItemExcluded = false;
      if (included) {
        filterItemExcluded = !included.has(value);
      } else if (excluded) {
        filterItemExcluded = excluded.has(value);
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

  // the expression box: a filter that works on the values themselves, so it also covers an attribute
  // that has too many values to list. While it is there the ticked values are not used.
  const expressionInput = $("<input>", { type: "text" })
    .addClass("pvtExpression")
    .attr({
      placeholder: opts.localeStrings.expressionPlaceholder,
      autocomplete: "off",
      spellcheck: "false",
    })
    .val(expressions.get(attr)?.text ?? "");
  const expressionError = $("<div>").addClass("pvtExpressionError").attr("role", "alert");
  $("<div>")
    .addClass("pvtExpressionBox")
    .append(
      $("<label>").append(
        $("<span>").addClass("pvtExpressionLabel").text(opts.localeStrings.expression),
        expressionInput,
      ),
      expressionError,
    )
    .appendTo(valueList);
  // a reader of the page hears the attribute along with the label
  expressionInput.attr("aria-label", `${opts.localeStrings.expression}: ${attr}`);
  // while there is an expression, it decides, so the ticks, the search and Select All / None are
  // switched off. The ticks are kept (and saved) and count again when the expression is cleared.
  const syncSelection = () => {
    const off = String(expressionInput.val()).trim() !== "";
    valueList.find("input.pvtFilter, input.pvtSearch, .pvtSelectionButton").prop("disabled", off);
    valueList.toggleClass("pvtSelectionOff", off);
  };
  expressionInput.on("input", () => {
    expressionError.text("");
    expressionInput.removeAttr("aria-invalid");
    syncSelection();
  });
  syncSelection();

  const attrElem = $("<li>").addClass(`axis_${index}`);

  const trigger = $("<span>")
    .addClass("pvtTriangle")
    .attr({
      role: "button",
      tabindex: "0",
      "aria-haspopup": "dialog",
      "aria-expanded": "false",
      "aria-label": `${opts.localeStrings.filterResults}: ${attr}`,
      title: `${opts.localeStrings.filterResults}: ${attr}`,
    })
    .html(" &#x25BE;");
  valueList.attr({ role: "dialog", "aria-label": attr, tabindex: "-1" });

  const entry: OpenBox = {
    cancel: () => cancelBox(),
    dismiss: () => cancelBox(false),
    owns: (target) => valueList[0].contains(target) || trigger[0].contains(target),
    isAttached: () => $.contains(document.documentElement, valueList[0]),
  };

  const closeBox = (restoreFocus = true) => {
    // give the focus back to the arrow, but only if the person was in the box
    const hadFocus = restoreFocus && valueList[0].contains(document.activeElement);
    if (
      expressions.has(attr) ||
      valueList.find("[type='checkbox']").length >
        valueList.find("[type='checkbox']:checked").length
    ) {
      attrElem.addClass("pvtFilteredAttribute");
    } else {
      attrElem.removeClass("pvtFilteredAttribute");
    }
    valueList.find(".pvtSearch").val("");
    valueList.find(".pvtCheckContainer p").show();
    // what was typed and not applied is dropped
    expressionInput.val(expressions.get(attr)?.text ?? "");
    syncSelection();
    expressionError.text("");
    expressionInput.removeAttr("aria-invalid");
    valueList.hide();
    trigger.attr("aria-expanded", "false");
    const at = openBoxes.indexOf(entry);
    if (at !== -1) openBoxes.splice(at, 1);
    if (hadFocus) trigger[0].focus();
  };

  const applyBox = () => {
    const typed = String(expressionInput.val()).trim();
    let test: ValuePredicate | null;
    try {
      test = parseExpression(typed, getSort(opts.sorters, attr));
    } catch (e) {
      // stay open, say what is wrong, and put the cursor back in the box
      expressionError.text((e as Error).message);
      expressionInput.attr("aria-invalid", "true")[0].focus();
      return;
    }
    const expressionChanged = typed !== (expressions.get(attr)?.text ?? "");
    if (test) expressions.set(attr, { text: typed, test });
    else expressions.delete(attr);
    const selectionChanged = valueList.find(".changed").removeClass("changed").length > 0;
    if (selectionChanged || expressionChanged) refresh();
    closeBox();
  };

  const cancelBox = (restoreFocus = true) => {
    valueList.find(".changed:checked").removeClass("changed").prop("checked", false);
    valueList.find(".changed:not(:checked)").removeClass("changed").prop("checked", true);
    closeBox(restoreFocus);
  };

  const finalButtons = $("<p>").appendTo(valueList);

  $("<button>", { type: "button" })
    .text(opts.localeStrings.apply)
    .attr("title", opts.localeStrings.tipApply)
    .appendTo(finalButtons)
    .on("click", applyBox);

  $("<button>", { type: "button" })
    .text(opts.localeStrings.cancel)
    .attr("title", opts.localeStrings.tipCancel)
    .appendTo(finalButtons)
    .on("click", () => cancelBox());

  // Enter applies, from the search box or a checkbox. On a button it presses that button, as usual.
  valueList.on("keydown", (e) => {
    if (!isEnter(e) || $(e.target).is("button, textarea, select")) return;
    e.preventDefault();
    applyBox();
  });

  const openBox = (fromKeyboard: boolean) => {
    // shown first: a hidden element has no offset parent to measure from
    valueList.show().css(boxPosition(valueList, trigger));
    trigger.attr("aria-expanded", "true");
    if (openBoxes.indexOf(entry) === -1) openBoxes.push(entry);
    listenForDismissal();
    // with the keyboard the focus goes to the first control; with a pointer it goes to the box itself,
    // so Escape works without a touch screen's on-screen keyboard opening
    const first = fromKeyboard
      ? valueList
          .find("input.pvtSearch, input.pvtFilter, input.pvtExpression, button")
          .filter(":enabled")
          .first()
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
    expressions: {},
    rowTotalsExpression: "",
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
    const attrValues: AttrValues = dictionary();
    const materializedInput: PivotRecord[] = [];
    let recordsProcessed = 0;
    PivotData.forEachRecord(input, opts.derivedAttributes, (record) => {
      if (!opts.filter(record)) return;
      materializedInput.push(record);
      for (const attr of Object.keys(record)) {
        if (attrValues[attr] == null) {
          attrValues[attr] = dictionary();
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

    const expressions = readExpressions(opts, attrValues);
    // the filter on the Totals column, as it is now (the box below changes it)
    let rowTotals = readRowTotals(opts);

    // start building the output
    const uiTable = $("<table>", { class: "pvtUi" }).attr("cellpadding", 5);

    // renderer control
    const rendererControl = $("<td>").addClass("pvtRendererControl pvtUiCell");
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
        expressions,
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

    // the arrow is only a symbol, so its tooltip (and accessible name) says which axis it is for, how
    // that axis is sorted now, and that a click changes it
    const orderTitle = (axis: "rows" | "cols", order: Order) => {
      const ls = opts.localeStrings;
      const sortedBy = {
        key_a_to_z: ls.tipOrderByName,
        value_a_to_z: ls.tipOrderByTotalUp,
        value_z_to_a: ls.tipOrderByTotalDown,
      }[order];
      return `${axis === "rows" ? ls.tipRows : ls.tipColumns}: ${sortedBy}\n${ls.tipOrderChange}`;
    };
    const orderArrow = (
      className: string,
      order: Order,
      axis: "rows" | "cols",
      symbol: "rowSymbol" | "colSymbol",
    ) => {
      const describe = (arrow: JQuery, current: Order) =>
        arrow.attr({ title: orderTitle(axis, current), "aria-label": orderTitle(axis, current) });
      return describe(
        $("<a>", { role: "button" })
          .addClass(className)
          .data("order", order)
          .html(ordering[order][symbol])
          .on("click", function () {
            const next = ordering[$(this).data("order") as Order].next;
            $(this).data("order", next);
            $(this).html(ordering[next][symbol]);
            describe($(this), next);
            refresh();
          }),
        order,
      );
    };
    const rowOrderArrow = orderArrow("pvtRowOrder", opts.rowOrder, "rows", "rowSymbol");
    const colOrderArrow = orderArrow("pvtColOrder", opts.colOrder, "cols", "colSymbol");

    // The filter on the Totals column. A button beside the aggregator opens a small box with an
    // expression, and the box works like the filter box of an attribute: Enter or Apply applies, Esc,
    // Cancel or a click elsewhere take back what was typed, and the focus goes back to the button.
    const totalsTip = opts.localeStrings.tipRowTotals;
    const totalsName = $("<span>").html(opts.localeStrings.totals).text(); // the label holds entities
    const totalsButton = $("<button>", { type: "button" })
      .addClass("pvtRowTotalsButton")
      .attr({ "aria-haspopup": "dialog", "aria-expanded": "false", title: totalsTip })
      .append(
        $("<span>").html(opts.localeStrings.totals),
        $("<span>").addClass("pvtRowTotalsCaret").attr("aria-hidden", "true").html(" &#x25BE;"),
      );
    const totalsInput = $("<input>", { type: "text" })
      .addClass("pvtExpression pvtRowTotalsExpression")
      .attr({
        placeholder: opts.localeStrings.expressionPlaceholder,
        autocomplete: "off",
        spellcheck: "false",
        title: totalsTip,
        "aria-label": totalsTip,
      })
      .val(rowTotals?.text ?? "");
    const totalsError = $("<div>").addClass("pvtExpressionError").attr("role", "alert");
    const totalsPopup = $("<div>")
      .addClass("pvtFilterBox")
      .attr({ role: "dialog", "aria-label": totalsName, tabindex: "-1" })
      .hide()
      .append(
        $("<h4>").append($("<span>").addClass("pvtRowTotalsLabel").html(opts.localeStrings.totals)),
        $("<div>")
          .addClass("pvtExpressionBox")
          .append(
            $("<label>").append(
              $("<span>").addClass("pvtExpressionLabel").text(opts.localeStrings.expression),
              totalsInput,
            ),
            totalsError,
          ),
      );
    // the button says when a filter is on, with the same mark as a filtered attribute
    const showTotalsFilter = () => {
      const text = rowTotals?.text ?? "";
      totalsButton
        .toggleClass("pvtFilteredAttribute", text !== "")
        .attr("title", text === "" ? totalsTip : `${totalsTip}: ${text}`);
    };
    showTotalsFilter();

    const totalsEntry: OpenBox = {
      cancel: () => closeTotals(),
      dismiss: () => closeTotals(false),
      owns: (target) => totalsPopup[0].contains(target) || totalsButton[0].contains(target),
      isAttached: () => $.contains(document.documentElement, totalsPopup[0]),
    };
    const closeTotals = (restoreFocus = true) => {
      // give the focus back to the button, but only if the person was in the box
      const hadFocus = restoreFocus && totalsPopup[0].contains(document.activeElement);
      // what was typed and not applied is dropped
      totalsInput.val(rowTotals?.text ?? "").removeAttr("aria-invalid");
      totalsError.text("");
      totalsPopup.hide();
      totalsButton.attr("aria-expanded", "false");
      const at = openBoxes.indexOf(totalsEntry);
      if (at !== -1) openBoxes.splice(at, 1);
      if (hadFocus) totalsButton[0].focus();
    };
    const openTotals = (fromKeyboard: boolean) => {
      // shown first: a hidden element has no offset parent to measure from
      totalsPopup.show().css(boxPosition(totalsPopup, totalsButton));
      totalsButton.attr("aria-expanded", "true");
      if (openBoxes.indexOf(totalsEntry) === -1) openBoxes.push(totalsEntry);
      listenForDismissal();
      // with the keyboard the focus goes to the text box; with a pointer it goes to the box itself,
      // so Escape works without a touch screen's on-screen keyboard opening
      (fromKeyboard ? totalsInput : totalsPopup)[0].focus();
    };
    const applyTotals = () => {
      const typed = String(totalsInput.val()).trim();
      let test: ValuePredicate | null;
      try {
        test = parseExpression(typed);
      } catch (e) {
        // stay open, say what is wrong, and put the cursor back in the box
        totalsError.text((e as Error).message);
        totalsInput.attr("aria-invalid", "true")[0].focus();
        return;
      }
      const changed = typed !== (rowTotals?.text ?? "");
      rowTotals = test ? { text: typed, test } : null;
      showTotalsFilter();
      closeTotals();
      if (changed) refresh();
    };

    $("<p>")
      .appendTo(totalsPopup)
      .append(
        $("<button>", { type: "button" })
          .text(opts.localeStrings.apply)
          .attr("title", opts.localeStrings.tipApply)
          .on("click", applyTotals),
        $("<button>", { type: "button" })
          .text(opts.localeStrings.cancel)
          .attr("title", opts.localeStrings.tipCancel)
          .on("click", () => closeTotals()),
      );
    totalsInput.on("input", () => {
      totalsError.text("");
      totalsInput.removeAttr("aria-invalid");
    });
    // Enter applies. On a button it presses that button, as usual.
    totalsPopup.on("keydown", (e) => {
      if (!isEnter(e) || $(e.target).is("button")) return;
      e.preventDefault();
      applyTotals();
    });
    // a click that comes from the keyboard (Enter or Space on the button) has a detail of 0
    totalsButton.on("click", (e) => {
      if (totalsButton.attr("aria-expanded") === "true") closeTotals();
      else openTotals((e.originalEvent as MouseEvent | undefined)?.detail === 0);
    });
    const totalsBox = $("<div>").addClass("pvtRowTotalsBox").append(totalsButton, totalsPopup);

    $("<td>")
      .addClass("pvtVals pvtUiCell")
      .appendTo(tr1)
      .append(aggregator)
      .append(rowOrderArrow)
      .append(colOrderArrow)
      .append($("<br>"))
      .append(totalsBox);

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
        // none: the first pass above has already worked them out and stored them in materializedInput,
        // and doing it again for every refresh is slow and doubles a value that replaces an attribute
        derivedAttributes: {},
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
        for (let x = 0; x < numInputsToProcess; x++) {
          const newDropdown = $("<select>")
            .addClass("pvtAttrDropdown")
            .append($("<option>"))
            .on("change", () => refresh());
          for (const attr of shownInAggregators) {
            newDropdown.append($("<option>").val(attr).text(attr));
          }
          totalsBox.before(newDropdown); // the dropdowns of the aggregator come before the totals box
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

      const expressionTests = [...expressions].map(([attr, { test }]) => [attr, test] as const);
      // the unticked values of each attribute as a set, as there may be a great many of them to look up
      // for every record. An expression replaces the ticked values of its attribute.
      const excluded = Object.keys(exclusions)
        .filter((attr) => !expressions.has(attr))
        .map((attr) => [attr, new Set(exclusions[attr])] as const);
      subopts.filter = (record) => {
        if (!opts.filter(record)) return false;
        for (const [attr, values] of excluded) {
          if (values.has("" + (record[attr] ?? "null"))) return false;
        }
        for (const [attr, test] of expressionTests) {
          if (!test(record[attr])) return false;
        }
        return true;
      };

      // The Totals column: work out the total of each row as the table would show it, then leave out
      // the records of the rows that fail the expression. The table is then worked out from the rest,
      // so the column totals and the grand total only count the rows that are shown.
      if (rowTotals && subopts.rows.length > 0) {
        const { test } = rowTotals;
        const baseFilter = subopts.filter as (record: PivotRecord) => boolean;
        const probe = new opts.dataClass(materializedInput, subopts);
        const hidden = new Set<string>();
        for (const rowKey of probe.getRowKeys()) {
          if (!test(probe.getAggregator(rowKey, []).value())) hidden.add(flatten(rowKey));
        }
        const rowAttrs = subopts.rows;
        subopts.filter = (record) =>
          baseFilter(record) && !hidden.has(flatten(rowAttrs.map((a) => record[a] ?? "null")));
      }

      pivotTable.pivot(materializedInput, subopts);
      const pivotUIOptions: ResolvedOptions = $.extend({}, opts, {
        cols: subopts.cols,
        rows: subopts.rows,
        colOrder: subopts.colOrder,
        rowOrder: subopts.rowOrder,
        vals,
        exclusions,
        inclusions,
        expressions: Object.fromEntries([...expressions].map(([attr, { text }]) => [attr, text])),
        rowTotalsExpression: rowTotals?.text ?? "",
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
