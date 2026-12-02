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
	// src/locales/nl.ts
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
	jquery.default.pivotUtilities.locales.nl = {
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
			tipExport: "De tabel downloaden zoals getoond, met de huidige filters"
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
			"Aantal in verhouding tot de kolom": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Tabel: jquery.default.pivotUtilities.renderers["Table"],
			"Tabel met staafdiagrammen": jquery.default.pivotUtilities.renderers["Table Barchart"],
			Warmtekaart: jquery.default.pivotUtilities.renderers["Heatmap"],
			"Warmtekaart per rij": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Warmtekaart per kolom": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.nl.js.map