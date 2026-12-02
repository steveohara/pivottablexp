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
	// src/locales/da.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var r = nf({
		thousandsSep: ".",
		decimalSep: ","
	});
	var t = nf({
		digitsAfterDecimal: 0,
		thousandsSep: ".",
		decimalSep: ","
	});
	var o = nf({
		digitsAfterDecimal: 1,
		scaler: 100,
		suffix: "%",
		thousandsSep: ".",
		decimalSep: ","
	});
	jquery.default.pivotUtilities.locales.da = {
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
			tipExport: "Download tabellen, som den vises, med de aktuelle filtre"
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
			"Andel af kolonner antal": tpl.fractionOf(tpl.count(), "col", o)
		},
		renderers: {
			Tabel: jquery.default.pivotUtilities.renderers.Table,
			"Tabel med søjler": jquery.default.pivotUtilities.renderers["Table Barchart"],
			Heatmap: jquery.default.pivotUtilities.renderers.Heatmap,
			"Heatmap per række": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Heatmap per kolonne": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.da.js.map