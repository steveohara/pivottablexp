(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? factory(require("jquery")) : typeof define === "function" && define.amd ? define(["jquery"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.jQuery));
})(this, function(jquery) {
	// \0rolldown/runtime.js
	var __create = Object.create;
	var __defProp = Object.defineProperty;
	var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
	var __getOwnPropNames = Object.getOwnPropertyNames;
	var __getProtoOf = Object.getPrototypeOf;
	var __hasOwnProp = Object.prototype.hasOwnProperty;
	var __copyProps = (to, from, except, desc) => {
		if (from && typeof from === "object" || typeof from === "function") {
			for (let key of __getOwnPropNames(from)) if (!__hasOwnProp.call(to, key) && key !== except) {
				desc = __getOwnPropDesc(from, key);
				__defProp(to, key, {
					get: desc && desc.get && !desc.configurable ? desc.get : () => from[key],
					enumerable: !desc || desc.enumerable
				});
			}
		}
		return to;
	};
	var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
		value: mod,
		enumerable: true
	}) : target, mod));
	jquery = __toESM(jquery);
	// src/locales/it.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var frFmt = nf({
		thousandsSep: " ",
		decimalSep: ","
	});
	var frFmtInt = nf({
		digitsAfterDecimal: 0,
		thousandsSep: " ",
		decimalSep: ","
	});
	var frFmtPct = nf({
		digitsAfterDecimal: 1,
		scaler: 100,
		suffix: "%",
		thousandsSep: " ",
		decimalSep: ","
	});
	jquery.default.pivotUtilities.locales.it = {
		localeStrings: {
			renderError: "Si è verificato un errore durante la creazione della tabella.",
			computeError: "Si è verificato un errore di calcolo nella tabella.",
			uiRenderError: "Si è verificato un errore durante il disegno di interfaccia della tabella pivot.",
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
			tipExport: "Scarica la tabella così come è mostrata, con i filtri attuali"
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
			"Numero proporzionale alla colonna": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Tabella: jquery.default.pivotUtilities.renderers["Table"],
			"Tabella con grafico": jquery.default.pivotUtilities.renderers["Table Barchart"],
			"Mappa di calore": jquery.default.pivotUtilities.renderers["Heatmap"],
			"Mappa di calore per righe": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Mappa di calore per colonne": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.it.js.map