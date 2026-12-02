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
	// src/locales/fr.ts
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
	jquery.default.pivotUtilities.locales.fr = {
		localeStrings: {
			renderError: "Une erreur est survenue en dessinant le tableau croisé.",
			computeError: "Une erreur est survenue en calculant le tableau croisé.",
			uiRenderError: "Une erreur est survenue en dessinant l'interface du tableau croisé dynamique.",
			selectAll: "Sélectionner tout",
			selectNone: "Sélectionner rien",
			tooMany: "(trop de valeurs à afficher)",
			filterResults: "Filtrer les valeurs",
			totals: "Totaux",
			vs: "sur",
			by: "par",
			apply: "Appliquer",
			cancel: "Annuler",
			tipSelectAll: "Cocher toutes les valeurs affichées",
			tipSelectNone: "Décocher toutes les valeurs affichées",
			tipApply: "Appliquer le filtre et fermer",
			tipCancel: "Annuler les modifications et fermer",
			tipRows: "Lignes",
			tipColumns: "Colonnes",
			tipOrderByName: "trié par nom, de A à Z",
			tipOrderByTotalUp: "trié par total, du plus petit au plus grand",
			tipOrderByTotalDown: "trié par total, du plus grand au plus petit",
			tipOrderChange: "Cliquer pour changer le tri",
			tipToggleControls: "Afficher ou masquer les contrôles",
			tipRowTotals: "Afficher uniquement les lignes dont le total respecte l'expression",
			tipColumnFilter: "Afficher uniquement les lignes dont la valeur dans cette colonne respecte l'expression",
			tipExport: "Télécharger le tableau tel qu'il est affiché, avec les filtres actuels"
		},
		aggregators: {
			Nombre: tpl.count(frFmtInt),
			"Nombre de valeurs uniques": tpl.countUnique(frFmtInt),
			"Liste de valeurs uniques": tpl.listUnique(", "),
			Somme: tpl.sum(frFmt),
			"Somme en entiers": tpl.sum(frFmtInt),
			Moyenne: tpl.average(frFmt),
			Minimum: tpl.min(frFmt),
			Maximum: tpl.max(frFmt),
			Premier: tpl.first(frFmt),
			Dernier: tpl.last(frFmt),
			"Ratio de sommes": tpl.sumOverSum(frFmt),
			"Borne supérieure 80%": tpl.sumOverSumBound80(true, frFmt),
			"Borne inférieure 80%": tpl.sumOverSumBound80(false, frFmt),
			"Somme en proportion du totale": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
			"Somme en proportion de la ligne": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
			"Somme en proportion de la colonne": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
			"Nombre en proportion du totale": tpl.fractionOf(tpl.count(), "total", frFmtPct),
			"Nombre en proportion de la ligne": tpl.fractionOf(tpl.count(), "row", frFmtPct),
			"Nombre en proportion de la colonne": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Table: jquery.default.pivotUtilities.renderers["Table"],
			"Table avec barres": jquery.default.pivotUtilities.renderers["Table Barchart"],
			"Carte de chaleur": jquery.default.pivotUtilities.renderers["Heatmap"],
			"Carte de chaleur par ligne": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Carte de chaleur par colonne": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.fr.js.map