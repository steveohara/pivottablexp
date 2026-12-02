import $ from "jquery";

const nf = $.pivotUtilities.numberFormat;
const tpl = $.pivotUtilities.aggregatorTemplates;

const r = nf({
  thousandsSep: ".",
  decimalSep: ",",
});

const t = nf({
  digitsAfterDecimal: 0,
  thousandsSep: ".",
  decimalSep: ",",
});

const o = nf({
  digitsAfterDecimal: 1,
  scaler: 100,
  suffix: "%",
  thousandsSep: ".",
  decimalSep: ",",
});

$.pivotUtilities.locales.da = {
  localeStrings: {
    renderError: "Der opstod en fejl, mens du trak i feltet",
    computeError: "Der opstod en fejl ved beregningen af feltet",
    uiRenderError: "Der opstod en fejl, mens den grafiske brugerflade blev beregnet",
    selectAll: "Vælg alle",
    selectNone: "Vælg ingen",
    tooMany: "(for mange værdier til at vise)",
    filterResults: "Filter værdier",
    totals: "I alt",
    vs: "vs",
    by: "af",
    tipSelectAll: "Markér alle viste værdier",
    tipSelectNone: "Fjern markeringen fra alle viste værdier",
    tipApply: "Anvend filteret og luk",
    tipCancel: "Kassér ændringerne og luk",
    tipRows: "Rækker",
    tipColumns: "Kolonner",
    tipOrderByName: "sorteret efter navn, A til Å",
    tipOrderByTotalUp: "sorteret efter total, lav til høj",
    tipOrderByTotalDown: "sorteret efter total, høj til lav",
    tipOrderChange: "Klik for at ændre rækkefølgen",
    tipToggleControls: "Vis/skjul kontrollerne",
    tipRowTotals: "Vis kun rækker, hvis totalværdi opfylder udtrykket",
    tipColumnFilter: "Vis kun rækker, hvis værdi i denne kolonne opfylder udtrykket",
    tipExport: "Download tabellen, som den vises, med de aktuelle filtre",
  },
  aggregators: {
    Antal: tpl.count(t),
    "Antal Unikke værdier": tpl.countUnique(t),
    "Liste unikke værdier": tpl.listUnique(", "),
    Sum: tpl.sum(r),
    "Sum i heltal": tpl.sum(t),
    Gennemsnit: tpl.average(r),
    Minimum: tpl.min(r),
    Maximum: tpl.max(r),
    "Sum iforhold til sum": tpl.sumOverSum(r),
    "Sum iforhold til sum, øverst 80%": tpl.sumOverSumBound80(true, r),
    "Sum iforhold til sum, lavest  80%": tpl.sumOverSumBound80(false, r),
    "Andel af i alt sum": tpl.fractionOf(tpl.sum(), "total", o),
    "Andel af række sum": tpl.fractionOf(tpl.sum(), "row", o),
    "Andel af kolonner sum": tpl.fractionOf(tpl.sum(), "col", o),
    "Andel af i alt antal": tpl.fractionOf(tpl.count(), "total", o),
    "Andel af række antal": tpl.fractionOf(tpl.count(), "row", o),
    "Andel af kolonner antal": tpl.fractionOf(tpl.count(), "col", o),
  },
  renderers: {
    Tabel: $.pivotUtilities.renderers.Table,
    "Tabel med søjler": $.pivotUtilities.renderers["Table Barchart"],
    Heatmap: $.pivotUtilities.renderers.Heatmap,
    "Heatmap per række": $.pivotUtilities.renderers["Row Heatmap"],
    "Heatmap per kolonne": $.pivotUtilities.renderers["Col Heatmap"],
  },
};
