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

$.pivotUtilities.locales.ru = {
  localeStrings: {
    renderError: "Ошибка рендеринга страницы.",
    computeError: "Ошибка табличных расчетов.",
    uiRenderError: "Ошибка во время прорисовки и динамического расчета таблицы.",
    selectAll: "Выбрать все",
    selectNone: "Снять выделение",
    tooMany: "(Выбрано слишком много значений)",
    filterResults: "Возможные значения",
    totals: "Всего",
    vs: "на",
    by: "с",
    tipSelectAll: "Отметить все показанные значения",
    tipSelectNone: "Снять отметку со всех показанных значений",
    tipApply: "Применить фильтр и закрыть",
    tipCancel: "Отменить изменения и закрыть",
    tipRows: "Строки",
    tipColumns: "Столбцы",
    tipOrderByName: "сортировка по названию, от А до Я",
    tipOrderByTotalUp: "сортировка по итогу, по возрастанию",
    tipOrderByTotalDown: "сортировка по итогу, по убыванию",
    tipOrderChange: "Нажмите, чтобы изменить порядок",
    tipToggleControls: "Показать/скрыть элементы управления",
    tipRowTotals: "Показывать только строки, итог которых удовлетворяет выражению",
    tipColumnFilter:
      "Показывать только строки, значение которых в этом столбце удовлетворяет выражению",
    tipExport: "Скачать таблицу в том виде, как она показана, с текущими фильтрами",
  },

  aggregators: {
    "Кол-во": tpl.count(frFmtInt),
    "Кол-во уникальных": tpl.countUnique(frFmtInt),
    "Список уникальных": tpl.listUnique(", "),
    Сумма: tpl.sum(frFmt),
    "Сумма целых": tpl.sum(frFmtInt),
    Среднее: tpl.average(frFmt),
    Минимум: tpl.min(frFmt),
    Максимум: tpl.max(frFmt),
    "Сумма по сумме": tpl.sumOverSum(frFmt),
    "80% верхней границы": tpl.sumOverSumBound80(true, frFmt),
    "80% нижней границы": tpl.sumOverSumBound80(false, frFmt),
    "Доля по всему": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
    "Доля по строке": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
    "Доля по столбцу": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
    "Кол-во по всему": tpl.fractionOf(tpl.count(), "total", frFmtPct),
    "Кол-во по строке": tpl.fractionOf(tpl.count(), "row", frFmtPct),
    "Кол-во по столбцу": tpl.fractionOf(tpl.count(), "col", frFmtPct),
  },

  renderers: {
    Таблица: $.pivotUtilities.renderers["Table"],
    "График столбцы": $.pivotUtilities.renderers["Table Barchart"], // TODO придумать более понятный вариант
    "Тепловая карта": $.pivotUtilities.renderers["Heatmap"],
    "Тепловая карта по строке": $.pivotUtilities.renderers["Row Heatmap"],
    "Тепловая карта по столбцу": $.pivotUtilities.renderers["Col Heatmap"],
  },
};
