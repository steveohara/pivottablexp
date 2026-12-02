import $ from "jquery";

const nf = $.pivotUtilities.numberFormat;
const tpl = $.pivotUtilities.aggregatorTemplates;

const csFmt = nf({ thousandsSep: " ", decimalSep: "," });
const csFmtInt = nf({
  digitsAfterDecimal: 0,
  thousandsSep: " ",
  decimalSep: ",",
});
const csFmtPct = nf({
  digitsAfterDecimal: 1,
  scaler: 100,
  suffix: "%",
  thousandsSep: " ",
  decimalSep: ",",
});

$.pivotUtilities.locales.cs = {
  localeStrings: {
    renderError: "Došlo k chybě při vykreslování výsledků PivotTable.",
    computeError: "Došlo k chybě při výpočtu výsledků PivotTable.",
    uiRenderError: "Došlo k chybě při vykreslování PivotTable UI.",
    selectAll: "Vybrat vše",
    selectNone: "Zrušit výběr",
    tooMany: "(příliš mnoho položek)",
    filterResults: "Hodnoty pro filtr",
    apply: "Použít",
    cancel: "Zrušit",
    totals: "Celkem",
    vs: "ku",
    by: "z",
    tipSelectAll: "Zaškrtnout všechny zobrazené hodnoty",
    tipSelectNone: "Zrušit zaškrtnutí všech zobrazených hodnot",
    tipApply: "Použít filtr a zavřít",
    tipCancel: "Zahodit změny a zavřít",
    tipRows: "Řádky",
    tipColumns: "Sloupce",
    tipOrderByName: "seřazeno podle názvu, A až Z",
    tipOrderByTotalUp: "seřazeno podle součtu, od nejnižšího po nejvyšší",
    tipOrderByTotalDown: "seřazeno podle součtu, od nejvyššího po nejnižší",
    tipOrderChange: "Kliknutím změníte řazení",
    tipToggleControls: "Zobrazit/skrýt ovládací prvky",
    tipRowTotals: "Zobrazit jen řádky, jejichž celková hodnota splňuje výraz",
    tipColumnFilter: "Zobrazit jen řádky, jejichž hodnota v tomto sloupci splňuje výraz",
    tipExport: "Stáhnout tabulku tak, jak je zobrazena, s aktuálními filtry",
  },

  aggregators: {
    Počet: tpl.count(csFmtInt),
    "Počet unikátních hodnot": tpl.countUnique(csFmtInt),
    "Výčet unikátních hodnot": tpl.listUnique(", "),
    Součet: tpl.sum(csFmt),
    "Celočíselný součet": tpl.sum(csFmtInt),
    Průměr: tpl.average(csFmt),
    Medián: tpl.median(csFmt),
    Rozptyl: tpl["var"](1, csFmt),
    "Směrodatná odchylka": tpl.stdev(1, csFmt),
    Minimum: tpl.min(csFmt),
    Maximum: tpl.max(csFmt),
    První: tpl.first(csFmt),
    Poslední: tpl.last(csFmt),
    "Součet přes součet": tpl.sumOverSum(csFmt),
    "80% horní hranice": tpl.sumOverSumBound80(true, csFmt),
    "80% spodní hranice": tpl.sumOverSumBound80(false, csFmt),
    "Součet jako poměr z celku": tpl.fractionOf(tpl.sum(), "total", csFmtPct),
    "Součet jako poměr z řádků": tpl.fractionOf(tpl.sum(), "row", csFmtPct),
    "Součet jako poměr ze sloupců": tpl.fractionOf(tpl.sum(), "col", csFmtPct),
    "Počet jako poměr z celku": tpl.fractionOf(tpl.count(), "total", csFmtPct),
    "Počet jako poměr z řádků": tpl.fractionOf(tpl.count(), "row", csFmtPct),
    "Počet jako poměr ze sloupců": tpl.fractionOf(tpl.count(), "col", csFmtPct),
  },

  renderers: {
    Tabulka: $.pivotUtilities.renderers["Table"],
    "Tabulka se sloupcovým grafem": $.pivotUtilities.renderers["Table Barchart"],
    "Teplotní mapa": $.pivotUtilities.renderers["Heatmap"],
    "Teplotní mapa z řádků": $.pivotUtilities.renderers["Row Heatmap"],
    "Teplotní mapa ze sloupců": $.pivotUtilities.renderers["Col Heatmap"],
  },
};
