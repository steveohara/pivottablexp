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
	// src/locales/sq.ts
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
	jquery.default.pivotUtilities.locales.sq = {
		localeStrings: {
			renderError: "Ka ndodhur një gabim gjatë shfaqjes së rezultateve të PivotTable.",
			computeError: "Ka ndodhur një gabim gjatë llogaritjes së rezultateve të PivotTable.",
			uiRenderError: "Ka ndodhur një gabim gjatë shfaqjes së ndërfaqes së PivotTable.",
			selectAll: "Përzgjedh të gjitha",
			selectNone: "Mos përzgjedh asnjërën",
			tooMany: "(shumë për t'u listuar)",
			filterResults: "Filtro vlerat",
			totals: "Totalet",
			vs: "kundër",
			by: "për",
			tipSelectAll: "Zgjidh të gjitha vlerat e shfaqura",
			tipSelectNone: "Hiq zgjedhjen e të gjitha vlerave të shfaqura",
			tipApply: "Zbato filtrin dhe mbylle",
			tipCancel: "Hidh poshtë ndryshimet dhe mbylle",
			tipRows: "Rreshtat",
			tipColumns: "Kolonat",
			tipOrderByName: "renditur sipas emrit, nga A në Zh",
			tipOrderByTotalUp: "renditur sipas totalit, nga më i vogli te më i madhi",
			tipOrderByTotalDown: "renditur sipas totalit, nga më i madhi te më i vogli",
			tipOrderChange: "Kliko për të ndryshuar renditjen",
			tipToggleControls: "Shfaq/fshih kontrollet",
			tipRowTotals: "Shfaq vetëm rreshtat që totali i tyre plotëson shprehjen",
			tipColumnFilter: "Shfaq vetëm rreshtat që vlera e tyre në këtë kolonë plotëson shprehjen",
			tipExport: "Shkarko tabelën siç shfaqet, me filtrat aktuale"
		},
		aggregators: {
			Numëro: tpl.count(frFmtInt),
			"Numëro vlerat unike": tpl.countUnique(frFmtInt),
			"Listo vlerat unike": tpl.listUnique(", "),
			Shuma: tpl.sum(frFmt),
			"Shuma si numër i plotë": tpl.sum(frFmtInt),
			Mesatarja: tpl.average(frFmt),
			Minimumi: tpl.min(frFmt),
			Maksimumi: tpl.max(frFmt),
			"Shuma mbi shumë": tpl.sumOverSum(frFmt),
			"80% kufiri i sipërm": tpl.sumOverSumBound80(true, frFmt),
			"80% kufiri i poshtëm": tpl.sumOverSumBound80(false, frFmt),
			"Shuma si thyesë e totalit": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
			"Shuma si thyesë e rreshtave": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
			"Shuma si thyesë e kolonave": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
			"Numërimi si thyesë e totalit": tpl.fractionOf(tpl.count(), "total", frFmtPct),
			"Numërimi si thyesë e rreshtave": tpl.fractionOf(tpl.count(), "row", frFmtPct),
			"Numërimi si thyesë e kolonave": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Tabela: jquery.default.pivotUtilities.renderers["Table"],
			"Tabela me diagram vertikal": jquery.default.pivotUtilities.renderers["Table Barchart"],
			Heatmap: jquery.default.pivotUtilities.renderers["Heatmap"],
			"Heatmap për rresht": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Heatmap për kolonë": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.sq.js.map