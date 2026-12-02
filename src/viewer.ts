/*
 * Pivot Viewer: wraps pivotUI to turn a web page into a self-contained data viewer.
 *
 *     $("#output").pivotViewer(data, {pivotUI: {rows: ["Province"]}})
 *
 * Adds, on top of pivotUI:
 *   - the UI state is remembered between visits (localStorage)
 *   - keyboard shortcuts: Ctrl/Cmd+S saves the page, with the current state
 *     embedded, to a new file; Ctrl/Cmd+R resets to the initial state;
 *     Ctrl/Cmd+H shows/hides the controls
 *   - a clickable arrow that shows/hides the controls
 *   - the rendered table is sized to fit the browser window
 *   - buttons that download the table as shown, as CSV and (when SheetJS is loaded) Excel
 *   - values of the form <a href="https://...">text</a> are shown as links
 *
 * The state embedded in a saved page lives in a
 * <script type="application/json" id="pivotState"> element. Requires pivottablexp.js,
 * and pivottablexp.viewer.css for the layout.
 */
import $ from "jquery";
import type { PivotInput, PivotUIOptions, PivotUIState } from "./types";

const STATE_ELEMENT_ID = "pivotState";

// only a plain http(s) link is converted, anything else is left as text
const linkPattern =
  /^<a\s+href=(["'])(https?:\/\/[^"'<>]*)\1(?:\s+target=(["'])_blank\3)?\s*>([^<]*)<\/a>$/i;

export type ViewerAction = "save" | "reset" | "toggle";

export interface PivotViewerOptions {
  /** Where the state is remembered, by default the URL of the page */
  storageKey?: string;
  /** The initial state, by default the one embedded in the page */
  state?: PivotUIState | null;
  /** The name suggested when saving, by default the page title */
  fileName?: string | null;
  /** The key to press with Ctrl/Cmd for each action; false disables the shortcuts */
  keys?: Partial<Record<ViewerAction, string | false | null>> | false;
  /**
   * The language of the interface, the key of a locale loaded from a pivottablexp.xx.js file ("fr").
   * It is passed to pivotUI and also translates the tooltip of the arrow that shows or hides the
   * controls. Default: "en".
   */
  locale?: string;
  /** Show links in labels */
  linkLabels?: boolean;
  /** Size the table to the window */
  fitToWindow?: boolean;
  /** Options for pivotUI */
  pivotUI?: PivotUIOptions;
}

export type ViewerActions = Record<ViewerAction, () => void>;

declare global {
  interface JQuery {
    pivotViewer(input: PivotInput, opts?: PivotViewerOptions): JQuery;
  }
}

/** Turns the text of the elements into a link, when it is a plain http(s) link */
function linkify(elems: JQuery): void {
  elems.each(function () {
    const elem = $(this);
    // the arrow of a column filter is not content: it is kept, and does not stop the label being a link
    const arrows = elem.children(".pvtColFilter");
    if (elem.children().length > arrows.length) return;
    const match = linkPattern.exec(elem.text().trim());
    if (!match) return;
    const link = $("<a>").attr("href", match[2]).text(match[4]);
    if (match[3]) link.attr({ target: "_blank", rel: "noopener noreferrer" });
    arrows.detach();
    elem.empty().append(link).append(arrows);
  });
}

/**
 * The URL of the page, ignoring the numeric suffix that browsers add to
 * re-downloaded files, e.g. "report (1).html"
 */
function defaultStorageKey(): string {
  return (
    document.location.href.split("#")[0].replace(/((%20)| )*[(][0-9]+[)][.]html$/, ".html") +
    "pivotdatakey"
  );
}

function readEmbeddedState(): PivotUIState | null {
  const text = document.getElementById(STATE_ELEMENT_ID)?.textContent;
  if (text == null || text.trim().length === 0) return null;
  try {
    return $.pivotUtilities.extractState(JSON.parse(text));
  } catch (e) {
    console.error(e instanceof Error ? e.stack : e);
    return null;
  }
}

/** A copy of the page with the given state embedded, as an HTML string */
function buildPage(page: HTMLElement, state: PivotUIState): string {
  const copy = page.cloneNode(true) as HTMLElement;
  let script = copy.querySelector<HTMLScriptElement>(`#${STATE_ELEMENT_ID}`);
  if (!script) {
    script = document.createElement("script");
    script.id = STATE_ELEMENT_ID;
    script.type = "application/json";
    (copy.querySelector("head") ?? copy).appendChild(script);
  }
  // escape "<" so the data can never close the script element
  script.textContent = JSON.stringify(state).replace(/</g, "\\u003c");
  return "<!DOCTYPE html>\n" + copy.outerHTML;
}

function downloadPage(html: string, fileName: string): void {
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  const link = $("<a>").attr({ href: url, download: fileName }).appendTo("body");
  link[0].click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Lets the user choose where to save where the browser supports it, otherwise downloads */
function writePage(html: string, fileName: string): Promise<void> | void {
  if (!window.showSaveFilePicker) return downloadPage(html, fileName);
  return window
    .showSaveFilePicker({
      suggestedName: fileName,
      types: [{ description: "HTML File", accept: { "text/html": [".html"] } }],
    })
    .then(async (handle) => {
      const writable = await handle.createWritable();
      await writable.write(html);
      await writable.close();
    })
    .catch((err: unknown) => {
      if ((err as Error | undefined)?.name === "AbortError") return; // the user cancelled
      console.error(err);
      downloadPage(html, fileName);
    });
}

function pivotViewer(el: JQuery, input: PivotInput, inputOpts: PivotViewerOptions = {}): JQuery {
  const defaultKeys = { save: "s", reset: "r", toggle: "h" };
  const opts = {
    storageKey: defaultStorageKey(),
    state: null,
    fileName: null,
    locale: "en",
    linkLabels: true,
    fitToWindow: true,
    pivotUI: {} as PivotUIOptions,
    ...inputOpts,
  };
  const keys: Partial<Record<ViewerAction, string | false | null>> =
    inputOpts.keys === false ? {} : { ...defaultKeys, ...inputOpts.keys };

  // taken before the page is modified or anything is rendered, this is what gets saved to a file
  const page = document.documentElement.cloneNode(true) as HTMLElement;

  el.addClass("pvtViewer");
  if (opts.fitToWindow) $("body").addClass("pvtViewerPage");

  const utils = $.pivotUtilities;
  const userOnRefresh = opts.pivotUI.onRefresh;

  const keepFilterBoxesVisible = () => {
    el.find(".pvtFilterBox:visible").each(function () {
      const box = $(this);
      const overflow =
        (box.offset()?.left ?? 0) + (box.outerWidth() ?? 0) + 10 - ($(window).width() ?? 0);
      if (overflow > 0) {
        box.css("left", Math.max(0, (parseFloat(box.css("left")) || 0) - overflow));
      }
    });
  };

  // keeps the scrolling to the table, not the whole page
  const fit = () => {
    if (!opts.fitToWindow) return;
    const cell = el.find("td.pvtRendererArea");
    if (!cell.length) return;
    const { left = 0, top = 0 } = cell.offset() ?? {};
    cell.height(Math.max(($(window).height() ?? 0) - top - 20, 50));
    cell.width(Math.max(($(window).width() ?? 0) - left - 20, 50));
    keepFilterBoxesVisible();
  };

  const uiOpts: PivotUIOptions = {
    renderers: $.extend({}, utils.renderers, utils.plotly_renderers, utils.c3_renderers),
    rowOrder: "value_z_to_a",
    colOrder: "value_z_to_a",
    sortAttributes: true,
    autoSortUnusedAttrs: true,
    unusedAttrsVertical: false,
    menuLimit: 2000,
    exportFormats: ["csv", "xlsx"],
    exportFileName: document.title || "pivot",
    ...opts.pivotUI,
    // state saved by the viewer is applied on top of this by pivotUI
    ...(opts.state ?? readEmbeddedState()),
    storageKey: opts.storageKey,
    onRefresh: (config) => {
      if (opts.linkLabels) linkify(el.find(".pvtRowLabel, .pvtColLabel"));
      fit();
      userOnRefresh?.(config);
    },
  };

  let uiVisible = uiOpts.showUI !== false;
  const { locales } = $.pivotUtilities;
  const strings = $.extend(
    {},
    locales.en.localeStrings,
    locales[opts.locale]?.localeStrings,
    opts.pivotUI.localeStrings,
  );
  const arrow = $("<div>", {
    class: "pvtToggleUI",
    title: strings.tipToggleControls,
  }).appendTo("body");
  const toggle = () => {
    uiVisible = !uiVisible;
    el.find(".pvtUiCell").css("display", uiVisible ? "" : "none");
    arrow.toggleClass("pvtToggleHide", uiVisible).toggleClass("pvtToggleShow", !uiVisible);
    fit();
  };
  arrow.addClass(uiVisible ? "pvtToggleHide" : "pvtToggleShow").on("click", toggle);

  const save = () => {
    const state = utils.extractState(el.data("pivotUIOptions"));
    const fileName = opts.fileName ?? (document.title || "pivot") + ".html";
    void writePage(buildPage(page, state), fileName.replace(/[\\/:*?"<>|]/g, "_"));
  };

  const reset = () => {
    utils.clearSavedState(opts.storageKey);
    location.reload();
  };

  const actions: ViewerActions = { save, reset, toggle };

  $(document)
    .off("keydown.pvtViewer")
    .on("keydown.pvtViewer", (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
      const pressed = (e.key ?? "").toLowerCase();
      for (const [action, key] of Object.entries(keys) as [ViewerAction, string | false | null][]) {
        if (key && key.toLowerCase() === pressed) {
          e.preventDefault();
          actions[action]();
          return;
        }
      }
    });

  $(window).off("resize.pvtViewer").on("resize.pvtViewer", fit);
  // the filter box has just been opened by pivotUI's own handler
  el.on("click", ".pvtTriangle, .pvtColFilter", () => {
    setTimeout(keepFilterBoxesVisible, 0);
  });

  el.pivotUI(input, uiOpts, false, opts.locale);

  if (opts.linkLabels) linkify(el.find(".pvtCheckContainer span.value"));
  fit();

  el.data("pivotViewer", actions);
  return el;
}

$.fn.pivotViewer = function (this: JQuery, input, inputOpts) {
  return pivotViewer(this, input, inputOpts);
};
