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

$.pivotUtilities.locales.it = {
  localeStrings: {
    renderError: "Si è verificato un errore durante la creazione della tabella.",
    computeError: "Si è verificato un errore di calcolo nella tabella.",
    uiRenderError:
      "Si è verificato un errore durante il disegno di interfaccia della tabella pivot.",
    selectAll: "Seleziona tutto",
    selectNone: "Deseleziona tutto",
    tooMany: "(troppi valori da visualizzare)",
    filterResults: "Filtra i valori",
    apply: "Applica",
    cancel: "Annulla",
    totals: "Totali",
    vs: "su",
    by: "da",
    tipSelectAll: "Seleziona tutti i valori mostrati",
    tipSelectNone: "Deseleziona tutti i valori mostrati",
    tipApply: "Applica il filtro e chiudi",
    tipCancel: "Annulla le modifiche e chiudi",
    tipRows: "Righe",
    tipColumns: "Colonne",
    tipOrderByName: "ordinato per nome, dalla A alla Z",
    tipOrderByTotalUp: "ordinato per totale, dal più basso al più alto",
    tipOrderByTotalDown: "ordinato per totale, dal più alto al più basso",
    tipOrderChange: "Fai clic per cambiare l'ordinamento",
    tipToggleControls: "Mostra o nascondi i controlli",
    tipRowTotals: "Mostra solo le righe il cui totale soddisfa l'espressione",
    tipColumnFilter: "Mostra solo le righe il cui valore in questa colonna soddisfa l'espressione",
    tipExport: "Scarica la tabella così come è mostrata, con i filtri attuali",
  },

  aggregators: {
    Numero: tpl.count(frFmtInt),
    "Numero di valori unici": tpl.countUnique(frFmtInt),
    "Elenco di valori unici": tpl.listUnique(", "),
    Somma: tpl.sum(frFmt),
    "Somma intera": tpl.sum(frFmtInt),
    Media: tpl.average(frFmt),
    Minimo: tpl.min(frFmt),
    Massimo: tpl.max(frFmt),
    Rapporto: tpl.sumOverSum(frFmt),
    "Limite superiore 80%": tpl.sumOverSumBound80(true, frFmt),
    "limite inferiore 80%": tpl.sumOverSumBound80(false, frFmt),
    "Somma proporzionale al totale": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
    "Somma proporzionale alla riga": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
    "Somma proporzionale alla colonna": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
    "Numero proporzionale al totale": tpl.fractionOf(tpl.count(), "total", frFmtPct),
    "Numero proporzionale alla riga": tpl.fractionOf(tpl.count(), "row", frFmtPct),
    "Numero proporzionale alla colonna": tpl.fractionOf(tpl.count(), "col", frFmtPct),
  },

  renderers: {
    Tabella: $.pivotUtilities.renderers["Table"],
    "Tabella con grafico": $.pivotUtilities.renderers["Table Barchart"],
    "Mappa di calore": $.pivotUtilities.renderers["Heatmap"],
    "Mappa di calore per righe": $.pivotUtilities.renderers["Row Heatmap"],
    "Mappa di calore per colonne": $.pivotUtilities.renderers["Col Heatmap"],
  },
};
