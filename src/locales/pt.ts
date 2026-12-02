import $ from "jquery";

const nf = $.pivotUtilities.numberFormat;
const tpl = $.pivotUtilities.aggregatorTemplates;
const r = $.pivotUtilities.renderers;
const gcr = $.pivotUtilities.gchart_renderers;
const d3r = $.pivotUtilities.d3_renderers;
const c3r = $.pivotUtilities.c3_renderers;

const frFmt = nf({ thousandsSep: ".", decimalSep: "," });
const frFmtInt = nf({
  digitsAfterDecimal: 0,
  thousandsSep: ".",
  decimalSep: ",",
});
const frFmtPct = nf({
  digitsAfterDecimal: 2,
  scaler: 100,
  suffix: "%",
  thousandsSep: ".",
  decimalSep: ",",
});

$.pivotUtilities.locales.pt = {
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
    tipExport: "Baixar a tabela como é mostrada, com os filtros atuais",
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
    "Contagem como Fração da Coluna": tpl.fractionOf(tpl.count(), "col", frFmtPct),
  },

  renderers: {
    Tabela: r["Table"],
    "Tabela com Barras": r["Table Barchart"],
    "Mapa de Calor": r["Heatmap"],
    "Mapa de Calor por Linhas": r["Row Heatmap"],
    "Mapa de Calor por Colunas": r["Col Heatmap"],
  },
};

if (gcr) {
  $.pivotUtilities.locales.pt.gchart_renderers = {
    "Gráfico de Linhas": gcr["Line Chart"],
    "Gráfico de Barras": gcr["Bar Chart"],
    "Gráfico de Barras Empilhadas": gcr["Stacked Bar Chart"],
    "Gráfico de Área": gcr["Area Chart"],
  };
}

if (d3r) {
  $.pivotUtilities.locales.pt.d3_renderers = {
    "Mapa de Árvore": d3r["Treemap"],
  };
}

if (c3r) {
  $.pivotUtilities.locales.pt.c3_renderers = {
    "Gráfico de Linhas": c3r["Line Chart"],
    "Gráfico de Barras": c3r["Bar Chart"],
    "Gráfico de Barras Empilhadas": c3r["Stacked Bar Chart"],
    "Gráfico de Área": c3r["Area Chart"],
  };
}
