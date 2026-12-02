import $ from "jquery";

const nf = $.pivotUtilities.numberFormat;
const tpl = $.pivotUtilities.aggregatorTemplates;

const frFmt = nf({ thousandsSep: " ", decimalSep: "," });
const frFmtInt = nf({
  digitsAfterDecimal: 0,
  thousandsSep: " ",
  decimalSep: ",",
});
const frFmtPct = nf({
  digitsAfterDecimal: 1,
  scaler: 100,
  suffix: "%",
  thousandsSep: " ",
  decimalSep: ",",
});

$.pivotUtilities.locales.es = {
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
    tipExport: "Descargar la tabla tal como se muestra, con los filtros actuales",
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
    "Proporción de la columna (cuenta)": tpl.fractionOf(tpl.count(), "col", frFmtPct),
  },

  renderers: {
    Tabla: $.pivotUtilities.renderers["Table"],
    "Tabla con barras": $.pivotUtilities.renderers["Table Barchart"],
    Heatmap: $.pivotUtilities.renderers["Heatmap"],
    "Heatmap por filas": $.pivotUtilities.renderers["Row Heatmap"],
    "Heatmap por columnas": $.pivotUtilities.renderers["Col Heatmap"],
  },
};
