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
	// src/locales/cs.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var csFmt = nf({
		thousandsSep: " ",
		decimalSep: ","
	});
	var csFmtInt = nf({
		digitsAfterDecimal: 0,
		thousandsSep: " ",
		decimalSep: ","
	});
	var csFmtPct = nf({
		digitsAfterDecimal: 1,
		scaler: 100,
		suffix: "%",
		thousandsSep: " ",
		decimalSep: ","
	});
	jquery.default.pivotUtilities.locales.cs = {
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
			tipExport: "Stáhnout tabulku tak, jak je zobrazena, s aktuálními filtry"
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
			"Počet jako poměr ze sloupců": tpl.fractionOf(tpl.count(), "col", csFmtPct)
		},
		renderers: {
			Tabulka: jquery.default.pivotUtilities.renderers["Table"],
			"Tabulka se sloupcovým grafem": jquery.default.pivotUtilities.renderers["Table Barchart"],
			"Teplotní mapa": jquery.default.pivotUtilities.renderers["Heatmap"],
			"Teplotní mapa z řádků": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Teplotní mapa ze sloupců": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.cs.js.map