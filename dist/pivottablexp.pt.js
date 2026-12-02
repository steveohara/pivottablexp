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
	// src/locales/pt.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var r = jquery.default.pivotUtilities.renderers;
	var gcr = jquery.default.pivotUtilities.gchart_renderers;
	var d3r = jquery.default.pivotUtilities.d3_renderers;
	var c3r = jquery.default.pivotUtilities.c3_renderers;
	var frFmt = nf({
		thousandsSep: ".",
		decimalSep: ","
	});
	var frFmtInt = nf({
		digitsAfterDecimal: 0,
		thousandsSep: ".",
		decimalSep: ","
	});
	var frFmtPct = nf({
		digitsAfterDecimal: 2,
		scaler: 100,
		suffix: "%",
		thousandsSep: ".",
		decimalSep: ","
	});
	jquery.default.pivotUtilities.locales.pt = {
		localeStrings: {
			renderError: "Ocorreu um error ao renderizar os resultados da Tabela Dinâmica.",
			computeError: "Ocorreu um error ao computar os resultados da Tabela Dinâmica.",
			uiRenderError: "Ocorreu um error ao renderizar a interface da Tabela Dinâmica.",
			selectAll: "Selecionar Tudo",
			selectNone: "Selecionar Nenhum",
			tooMany: "(demais para listar)",
			filterResults: "Filtrar resultados",
			totals: "Totais",
			apply: "Aplicar",
			cancel: "Cancelar",
			vs: "vs",
			by: "por",
			tipSelectAll: "Marcar todos os valores apresentados",
			tipSelectNone: "Desmarcar todos os valores apresentados",
			tipApply: "Aplicar o filtro e fechar",
			tipCancel: "Descartar as alterações e fechar",
			tipRows: "Linhas",
			tipColumns: "Colunas",
			tipOrderByName: "ordenado por nome, de A a Z",
			tipOrderByTotalUp: "ordenado por total, do menor para o maior",
			tipOrderByTotalDown: "ordenado por total, do maior para o menor",
			tipOrderChange: "Clique para alterar a ordem",
			tipToggleControls: "Mostrar/ocultar os controles",
			tipRowTotals: "Mostrar apenas as linhas cujo total cumpre a expressão",
			tipColumnFilter: "Mostrar apenas as linhas cujo valor nesta coluna cumpre a expressão",
			tipExport: "Baixar a tabela como é mostrada, com os filtros atuais"
		},
		aggregators: {
			Contagem: tpl.count(frFmtInt),
			"Contagem de Valores únicos": tpl.countUnique(frFmtInt),
			"Lista de Valores únicos": tpl.listUnique(", "),
			Soma: tpl.sum(frFmt),
			"Soma de Inteiros": tpl.sum(frFmtInt),
			Média: tpl.average(frFmt),
			Mediana: tpl.median(frFmt),
			Variancia: tpl.var(1, frFmt),
			"Desvio Padrão da Amostra": tpl.stdev(1, frFmt),
			Mínimo: tpl.min(frFmt),
			Máximo: tpl.max(frFmt),
			Primeiro: tpl.first(frFmt),
			Último: tpl.last(frFmt),
			"Soma sobre Soma": tpl.sumOverSum(frFmt),
			"Limite Superior a 80%": tpl.sumOverSumBound80(true, frFmt),
			"Limite Inferior a 80%": tpl.sumOverSumBound80(false, frFmt),
			"Soma como Fração do Total": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
			"Soma como Fração da Linha": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
			"Soma como Fração da Coluna": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
			"Contagem como Fração do Total": tpl.fractionOf(tpl.count(), "total", frFmtPct),
			"Contagem como Fração da Linha": tpl.fractionOf(tpl.count(), "row", frFmtPct),
			"Contagem como Fração da Coluna": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Tabela: r["Table"],
			"Tabela com Barras": r["Table Barchart"],
			"Mapa de Calor": r["Heatmap"],
			"Mapa de Calor por Linhas": r["Row Heatmap"],
			"Mapa de Calor por Colunas": r["Col Heatmap"]
		}
	};
	if (gcr) jquery.default.pivotUtilities.locales.pt.gchart_renderers = {
		"Gráfico de Linhas": gcr["Line Chart"],
		"Gráfico de Barras": gcr["Bar Chart"],
		"Gráfico de Barras Empilhadas": gcr["Stacked Bar Chart"],
		"Gráfico de Área": gcr["Area Chart"]
	};
	if (d3r) jquery.default.pivotUtilities.locales.pt.d3_renderers = { "Mapa de Árvore": d3r["Treemap"] };
	if (c3r) jquery.default.pivotUtilities.locales.pt.c3_renderers = {
		"Gráfico de Linhas": c3r["Line Chart"],
		"Gráfico de Barras": c3r["Bar Chart"],
		"Gráfico de Barras Empilhadas": c3r["Stacked Bar Chart"],
		"Gráfico de Área": c3r["Area Chart"]
	};
});

//# sourceMappingURL=pivottablexp.pt.js.map