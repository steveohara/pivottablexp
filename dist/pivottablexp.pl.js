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
	// src/locales/pl.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var plFmt = nf({
		thousandsSep: " ",
		decimalSep: ","
	});
	var plFmtInt = nf({
		digitsAfterDecimal: 0,
		thousandsSep: " ",
		decimalSep: ","
	});
	var plFmtPct = nf({
		digitsAfterDecimal: 1,
		scaler: 100,
		suffix: "%",
		thousandsSep: " ",
		decimalSep: ","
	});
	jquery.default.pivotUtilities.locales.pl = {
		localeStrings: {
			renderError: "Wystąpił błąd podczas renderowania wyników PivotTable.",
			computeError: "Wystąpił błąd podczas obliczania wyników PivotTable.",
			uiRenderError: "Wystąpił błąd podczas renderowania UI PivotTable.",
			selectAll: "Zaznacz wszystko",
			selectNone: "Odznacz wszystkie",
			tooMany: "(za dużo do wylistowania)",
			filterResults: "Filtruj wartości",
			apply: "Zastosuj",
			cancel: "Anuluj",
			totals: "Podsumowanie",
			vs: "vs",
			by: "przez",
			tipSelectAll: "Zaznacz wszystkie wyświetlone wartości",
			tipSelectNone: "Odznacz wszystkie wyświetlone wartości",
			tipApply: "Zastosuj filtr i zamknij",
			tipCancel: "Odrzuć zmiany i zamknij",
			tipRows: "Wiersze",
			tipColumns: "Kolumny",
			tipOrderByName: "posortowano według nazwy, od A do Z",
			tipOrderByTotalUp: "posortowano według sumy, rosnąco",
			tipOrderByTotalDown: "posortowano według sumy, malejąco",
			tipOrderChange: "Kliknij, aby zmienić kolejność",
			tipToggleControls: "Pokaż/ukryj kontrolki",
			tipRowTotals: "Pokaż tylko wiersze, których suma spełnia wyrażenie",
			tipColumnFilter: "Pokaż tylko wiersze, których wartość w tej kolumnie spełnia wyrażenie",
			tipExport: "Pobierz tabelę tak, jak jest wyświetlana, z bieżącymi filtrami"
		},
		aggregators: {
			Liczba: tpl.count(plFmtInt),
			"Liczba Unikatowych Wartości": tpl.countUnique(plFmtInt),
			"Lista Unikatowych Wartości": tpl.listUnique(", "),
			Suma: tpl.sum(plFmt),
			"Całkowita Suma": tpl.sum(plFmtInt),
			Średnia: tpl.average(plFmt),
			Minimum: tpl.min(plFmt),
			Maksimum: tpl.max(plFmt),
			Pierwszy: tpl.first(plFmt),
			Ostatni: tpl.last(plFmt),
			"Suma po Sumie": tpl.sumOverSum(plFmt),
			"80% Kres Dolny": tpl.sumOverSumBound80(true, plFmt),
			"80% Kres Górny": tpl.sumOverSumBound80(false, plFmt),
			"Suma jako Ułamek Całości": tpl.fractionOf(tpl.sum(), "total", plFmtPct),
			"Suma jako Ułamek w Wierszach": tpl.fractionOf(tpl.sum(), "row", plFmtPct),
			"Suma jako Ułamek w Kolumnach": tpl.fractionOf(tpl.sum(), "col", plFmtPct),
			"Liczba jako Ułamek Całości": tpl.fractionOf(tpl.count(), "total", plFmtPct),
			"Liczba jako Ułamek w Wierszach": tpl.fractionOf(tpl.count(), "row", plFmtPct),
			"Liczba jako Ułamek w Kolumnach": tpl.fractionOf(tpl.count(), "col", plFmtPct)
		},
		renderers: {
			Tabela: jquery.default.pivotUtilities.renderers["Table"],
			"Tabela z Wykresem Słupkowym": jquery.default.pivotUtilities.renderers["Table Barchart"],
			"Mapa cieplna": jquery.default.pivotUtilities.renderers["Heatmap"],
			"Mapa cieplna po Wierszach": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Mapa cieplna po Kolumnach": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.pl.js.map