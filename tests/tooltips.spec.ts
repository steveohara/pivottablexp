import $ from "jquery";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import "../src/pivot";
import "../src/viewer";
import { enLocaleStrings } from "../src/locales";
import "../src/locales/cs";
import "../src/locales/da";
import "../src/locales/de";
import "../src/locales/es";
import "../src/locales/fr";
import "../src/locales/it";
import "../src/locales/jp";
import "../src/locales/nl";
import "../src/locales/pl";
import "../src/locales/pt";
import "../src/locales/ru";
import "../src/locales/sq";
import "../src/locales/tr";
import "../src/locales/zh";
import type { PivotUIOptions } from "../src/types";
import { refreshed } from "./helpers";

/*
 * The tooltips of the buttons and icons. They are locale strings (the "tip..." ones), so a translation
 * file or the localeStrings option changes them, and a locale without them falls back to English.
 */

const data = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ n, colour: ["red", "green", "blue"][n % 3] }));

let container: JQuery;

async function setup(opts: PivotUIOptions = {}, locale?: string) {
  container = $("<div>").appendTo(document.body);
  await refreshed((onRefresh) => container.pivotUI(data, { ...opts, onRefresh }, false, locale));
}

const title = (el: JQuery) => el.attr("title");
const filterBox = (attr: string) =>
  container.find(".pvtFilterBox").filter((_, box) => $(box).attr("aria-label") === attr);
const button = (attr: string, label: string) =>
  filterBox(attr)
    .find("button")
    .filter((_, b) => $(b).text() === label);

beforeEach(() => localStorage.clear());
afterEach(async () => {
  // a click on a sort arrow schedules a refresh, which must not run on a removed interface
  await new Promise((resolve) => setTimeout(resolve, 30));
  container.remove();
  $(".pvtToggleUI").remove();
});

describe("tooltips in English", () => {
  it("name the filter arrow and the four buttons of a filter box", async () => {
    await setup();
    const arrow = container.find(".pvtTriangle").first();
    expect(title(arrow)).toBe(arrow.attr("aria-label"));
    expect(title(arrow)).toMatch(/^Filter values: /);
    expect(title(button("n", "Select All"))).toBe("Tick all the values shown in the list");
    expect(title(button("n", "Select None"))).toBe("Untick all the values shown in the list");
    expect(title(button("n", "Apply"))).toBe("Apply the filter and close");
    expect(title(button("n", "Cancel"))).toBe("Discard the changes and close");
  });

  it("say which axis a sort arrow is for, how it is sorted, and that a click changes it", async () => {
    await setup();
    const rows = container.find("a.pvtRowOrder");
    const cols = container.find("a.pvtColOrder");
    expect(title(rows)).toBe("Rows: sorted by name, A to Z\nClick to change the order");
    expect(title(cols)).toBe("Columns: sorted by name, A to Z\nClick to change the order");
    expect(rows.attr("aria-label")).toBe(title(rows));
  });

  it("follow the sort order as it is changed", async () => {
    await setup();
    const rows = container.find("a.pvtRowOrder");
    rows.trigger("click");
    expect(title(rows)).toBe("Rows: sorted by total, low to high\nClick to change the order");
    rows.trigger("click");
    expect(title(rows)).toBe("Rows: sorted by total, high to low\nClick to change the order");
    rows.trigger("click");
    expect(title(rows)).toBe("Rows: sorted by name, A to Z\nClick to change the order");
    expect(title(container.find("a.pvtColOrder"))).toContain("sorted by name"); // untouched
  });

  it("start from the sort order given in the options", async () => {
    await setup({ rowOrder: "value_z_to_a", colOrder: "value_a_to_z" });
    expect(title(container.find("a.pvtRowOrder"))).toContain("Rows: sorted by total, high to low");
    expect(title(container.find("a.pvtColOrder"))).toContain("Columns: sorted by total, low");
  });

  it("can be changed with the localeStrings option, and the rest stay as they were", async () => {
    await setup({ localeStrings: { tipApply: "Go", tipRows: "Down the side" } });
    expect(title(button("n", "Apply"))).toBe("Go");
    expect(title(button("n", "Cancel"))).toBe("Discard the changes and close");
    expect(title(container.find("a.pvtRowOrder"))).toMatch(/^Down the side: /);
  });
});

describe("translated tooltips", () => {
  it("use the strings of the locale", async () => {
    await setup({}, "fr");
    expect(title(button("n", "Appliquer"))).toBe("Appliquer le filtre et fermer");
    expect(title(button("n", "Annuler"))).toBe("Annuler les modifications et fermer");
    expect(title(button("n", "Sélectionner tout"))).toBe("Cocher toutes les valeurs affichées");
    expect(title(container.find("a.pvtRowOrder"))).toBe(
      "Lignes: trié par nom, de A à Z\nCliquer pour changer le tri",
    );
    container.find("a.pvtColOrder").trigger("click");
    expect(title(container.find("a.pvtColOrder"))).toBe(
      "Colonnes: trié par total, du plus petit au plus grand\nCliquer pour changer le tri",
    );
    expect(title(container.find(".pvtTriangle").first())).toMatch(/^Filtrer les valeurs: /);
  });

  it("fall back to English for a locale that has none of them", async () => {
    $.pivotUtilities.locales.bare = {
      aggregators: $.pivotUtilities.aggregators,
      renderers: $.pivotUtilities.renderers,
      localeStrings: { apply: "Zzz" },
    };
    try {
      await setup({}, "bare");
      expect(title(button("n", "Zzz"))).toBe("Apply the filter and close");
    } finally {
      delete $.pivotUtilities.locales.bare;
    }
  });

  it("exist in every translation, and are not left in English", () => {
    const tips = Object.keys(enLocaleStrings).filter((k) => k.startsWith("tip"));
    expect(tips).toHaveLength(13);
    const locales = $.pivotUtilities.locales;
    const translated = Object.keys(locales).filter((k) => k !== "en");
    expect(translated.sort()).toEqual(
      ["cs", "da", "de", "es", "fr", "it", "ja", "nl", "pl", "pt", "ru", "sq", "tr", "zh"].sort(),
    );
    for (const locale of translated) {
      const strings = locales[locale].localeStrings as Record<string, string>;
      for (const tip of tips) {
        expect(strings[tip], `${locale} ${tip}`).toBeTruthy();
        expect(strings[tip], `${locale} ${tip}`).not.toBe(
          (enLocaleStrings as unknown as Record<string, string>)[tip],
        );
      }
    }
  });
});

describe("the tooltip of the viewer arrow", () => {
  const viewer = (opts = {}) => {
    container = $("<div>").appendTo(document.body);
    container.pivotViewer(data, { storageKey: "pvt-tooltip-test", ...opts });
    return $(".pvtToggleUI");
  };

  it("is in English by default", () => {
    expect(title(viewer())).toBe("Show/hide the controls");
  });

  it("is translated with the locale option, which also goes to pivotUI", () => {
    const arrow = viewer({ locale: "de" });
    expect(title(arrow)).toBe("Steuerelemente ein-/ausblenden");
    // the filter boxes of the interface it draws are German too (the label of Apply is not translated)
    expect(title(button("n", "Apply"))).toBe("Filter anwenden und schließen");
  });

  it("can be set with the localeStrings of pivotUI, and an unknown locale is English", () => {
    expect(title(viewer({ pivotUI: { localeStrings: { tipToggleControls: "Controls" } } }))).toBe(
      "Controls",
    );
    $(".pvtToggleUI").remove();
    expect(title(viewer({ locale: "xx" }))).toBe("Show/hide the controls");
  });
});
