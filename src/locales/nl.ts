import $ from "jquery";

const nf = $.pivotUtilities.numberFormat;
const tpl = $.pivotUtilities.aggregatorTemplates;

const frFmt = nf({ thousandsSep: " ", decimalSep: "," });
const frFmtInt = nf({
  digitsAfterDecimal: 0,
  thousandsSep: " ",
  decimalSep: ",",
});
const frFmtPct = nf({
  digitsAfterDecimal: 1,
  scaler: 100,
  suffix: "%",
  thousandsSep: " ",
  decimalSep: ",",
});

$.pivotUtilities.locales.nl = {
  localeStrings: {
    renderError: "Er is een fout opgetreden bij het renderen van de kruistabel.",
    computeError: "Er is een fout opgetreden bij het berekenen van de kruistabel.",
    uiRenderError: "Er is een fout opgetreden bij het tekenen van de interface van de kruistabel.",
    selectAll: "Alles selecteren",
    selectNone: "Niets selecteren",
    tooMany: "(te veel waarden om weer te geven)",
    filterResults: "Filter resultaten",
    totals: "Totaal",
    vs: "versus",
    by: "per",
    tipSelectAll: "Alle getoonde waarden aanvinken",
    tipSelectNone: "Alle getoonde waarden uitvinken",
    tipApply: "Filter toepassen en sluiten",
    tipCancel: "Wijzigingen negeren en sluiten",
    tipRows: "Rijen",
    tipColumns: "Kolommen",
    tipOrderByName: "gesorteerd op naam, A tot Z",
    tipOrderByTotalUp: "gesorteerd op totaal, laag naar hoog",
    tipOrderByTotalDown: "gesorteerd op totaal, hoog naar laag",
    tipOrderChange: "Klik om de volgorde te wijzigen",
    tipToggleControls: "Besturing tonen/verbergen",
    tipRowTotals: "Alleen rijen tonen waarvan het totaal aan de expressie voldoet",
    tipColumnFilter: "Alleen rijen tonen waarvan de waarde in deze kolom aan de expressie voldoet",
    tipExport: "De tabel downloaden zoals getoond, met de huidige filters",
  },

  aggregators: {
    Aantal: tpl.count(frFmtInt),
    "Aantal unieke waarden": tpl.countUnique(frFmtInt),
    "Lijst unieke waarden": tpl.listUnique(", "),
    Som: tpl.sum(frFmt),
    "Som van gehele getallen": tpl.sum(frFmtInt),
    Gemiddelde: tpl.average(frFmt),
    Minimum: tpl.min(frFmt),
    Maximum: tpl.max(frFmt),
    Eerste: tpl.first(frFmt),
    Laatste: tpl.last(frFmt),
    "Som over som": tpl.sumOverSum(frFmt),
    "80% bovengrens": tpl.sumOverSumBound80(true, frFmt),
    "80% ondergrens": tpl.sumOverSumBound80(false, frFmt),
    "Som in verhouding tot het totaal": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
    "Som in verhouding tot de rij": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
    "Som in verhouding tot de kolom": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
    "Aantal in verhouding tot het totaal": tpl.fractionOf(tpl.count(), "total", frFmtPct),
    "Aantal in verhouding tot de rij": tpl.fractionOf(tpl.count(), "row", frFmtPct),
    "Aantal in verhouding tot de kolom": tpl.fractionOf(tpl.count(), "col", frFmtPct),
  },

  renderers: {
    Tabel: $.pivotUtilities.renderers["Table"],
    "Tabel met staafdiagrammen": $.pivotUtilities.renderers["Table Barchart"],
    Warmtekaart: $.pivotUtilities.renderers["Heatmap"],
    "Warmtekaart per rij": $.pivotUtilities.renderers["Row Heatmap"],
    "Warmtekaart per kolom": $.pivotUtilities.renderers["Col Heatmap"],
  },
};
