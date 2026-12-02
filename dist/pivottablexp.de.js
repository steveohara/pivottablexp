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
	// src/locales/de.ts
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
	jquery.default.pivotUtilities.locales.de = {
		localeStrings: {
			renderError: "Bei der Darstellung der Pivot-Tabelle ist ein Fehler aufgetreten.",
			computeError: "Bei der Berechnung der Pivot-Tabelle ist ein Fehler aufgetreten.",
			uiRenderError: "Bei der Darstellung Oberfläche der Pivot-Tabelle ist ein Fehler aufgetreten.",
			selectAll: "Alles auswählen",
			selectNone: "Nichts auswählen",
			tooMany: "(zu viele für Liste)",
			filterResults: "Ergebnisse filtern",
			totals: "Gesamt",
			vs: "gegen",
			by: "pro",
			tipSelectAll: "Alle angezeigten Werte markieren",
			tipSelectNone: "Markierung aller angezeigten Werte aufheben",
			tipApply: "Filter anwenden und schließen",
			tipCancel: "Änderungen verwerfen und schließen",
			tipRows: "Zeilen",
			tipColumns: "Spalten",
			tipOrderByName: "sortiert nach Name, A bis Z",
			tipOrderByTotalUp: "sortiert nach Summe, aufsteigend",
			tipOrderByTotalDown: "sortiert nach Summe, absteigend",
			tipOrderChange: "Klicken, um die Sortierung zu ändern",
			tipToggleControls: "Steuerelemente ein-/ausblenden",
			tipRowTotals: "Nur Zeilen anzeigen, deren Gesamtwert den Ausdruck erfüllt",
			tipColumnFilter: "Nur Zeilen anzeigen, deren Wert in dieser Spalte den Ausdruck erfüllt",
			tipExport: "Tabelle wie angezeigt herunterladen, mit den aktuellen Filtern"
		},
		aggregators: {
			Anzahl: tpl.count(frFmtInt),
			"Anzahl eindeutiger Werte": tpl.countUnique(frFmtInt),
			"Liste eindeutiger Werte": tpl.listUnique(", "),
			Summe: tpl.sum(frFmt),
			"Ganzzahlige Summe": tpl.sum(frFmtInt),
			Durchschnitt: tpl.average(frFmt),
			Minimum: tpl.min(frFmt),
			Maximum: tpl.max(frFmt),
			"Summe über Summe": tpl.sumOverSum(frFmt),
			"80% Obergrenze": tpl.sumOverSumBound80(true, frFmt),
			"80% Untergrenze": tpl.sumOverSumBound80(false, frFmt),
			"Summe als Anteil von Gesamt": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
			"Summe als Anteil von Zeile": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
			"Summe als Anteil von Spalte": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
			"Anzahl als Anteil von Gesamt": tpl.fractionOf(tpl.count(), "total", frFmtPct),
			"Anzahl als Anteil von Zeile": tpl.fractionOf(tpl.count(), "row", frFmtPct),
			"Anzahl als Anteil von Spalte": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Tabelle: jquery.default.pivotUtilities.renderers["Table"],
			"Tabelle mit Balkendiagramm": jquery.default.pivotUtilities.renderers["Table Barchart"],
			Heatmap: jquery.default.pivotUtilities.renderers["Heatmap"],
			"Heatmap pro Zeile": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Heatmap pro Spalte": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.de.js.map