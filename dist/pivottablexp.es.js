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
	// src/locales/es.ts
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
	jquery.default.pivotUtilities.locales.es = {
		localeStrings: {
			renderError: "Ocurrió un error durante la interpretación de la tabla dinámica.",
			computeError: "Ocurrió un error durante el cálculo de la tabla dinámica.",
			uiRenderError: "Ocurrió un error durante el dibujado de la tabla dinámica.",
			selectAll: "Seleccionar todo",
			selectNone: "Deseleccionar todo",
			tooMany: "(demasiados valores)",
			filterResults: "Filtrar resultados",
			totals: "Totales",
			vs: "vs",
			by: "por",
			apply: "Aplicar",
			cancel: "Cancelar",
			tipSelectAll: "Marcar todos los valores mostrados",
			tipSelectNone: "Desmarcar todos los valores mostrados",
			tipApply: "Aplicar el filtro y cerrar",
			tipCancel: "Descartar los cambios y cerrar",
			tipRows: "Filas",
			tipColumns: "Columnas",
			tipOrderByName: "ordenado por nombre, de la A a la Z",
			tipOrderByTotalUp: "ordenado por total, de menor a mayor",
			tipOrderByTotalDown: "ordenado por total, de mayor a menor",
			tipOrderChange: "Haga clic para cambiar el orden",
			tipToggleControls: "Mostrar u ocultar los controles",
			tipRowTotals: "Mostrar solo las filas cuyo total cumple la expresión",
			tipColumnFilter: "Mostrar solo las filas cuyo valor en esta columna cumple la expresión",
			tipExport: "Descargar la tabla tal como se muestra, con los filtros actuales"
		},
		aggregators: {
			Cuenta: tpl.count(frFmtInt),
			"Cuenta de valores únicos": tpl.countUnique(frFmtInt),
			"Lista de valores únicos": tpl.listUnique(", "),
			Suma: tpl.sum(frFmt),
			"Suma de enteros": tpl.sum(frFmtInt),
			Promedio: tpl.average(frFmt),
			Mediana: tpl.median(frFmt),
			Diferencia: tpl.var(1, frFmt),
			"Desviación estándar de la muestra": tpl.stdev(1, frFmt),
			Mínimo: tpl.min(frFmt),
			Máximo: tpl.max(frFmt),
			Primero: tpl.first(frFmt),
			Pasado: tpl.last(frFmt),
			"Suma de sumas": tpl.sumOverSum(frFmt),
			"Cota 80% superior": tpl.sumOverSumBound80(true, frFmt),
			"Cota 80% inferior": tpl.sumOverSumBound80(false, frFmt),
			"Proporción del total (suma)": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
			"Proporción de la fila (suma)": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
			"Proporción de la columna (suma)": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
			"Proporción del total (cuenta)": tpl.fractionOf(tpl.count(), "total", frFmtPct),
			"Proporción de la fila (cuenta)": tpl.fractionOf(tpl.count(), "row", frFmtPct),
			"Proporción de la columna (cuenta)": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Tabla: jquery.default.pivotUtilities.renderers["Table"],
			"Tabla con barras": jquery.default.pivotUtilities.renderers["Table Barchart"],
			Heatmap: jquery.default.pivotUtilities.renderers["Heatmap"],
			"Heatmap por filas": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Heatmap por columnas": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.es.js.map