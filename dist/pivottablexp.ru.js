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
	// src/locales/ru.ts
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
	jquery.default.pivotUtilities.locales.ru = {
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
			tipColumnFilter: "Показывать только строки, значение которых в этом столбце удовлетворяет выражению",
			tipExport: "Скачать таблицу в том виде, как она показана, с текущими фильтрами"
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
			"Кол-во по столбцу": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Таблица: jquery.default.pivotUtilities.renderers["Table"],
			"График столбцы": jquery.default.pivotUtilities.renderers["Table Barchart"],
			"Тепловая карта": jquery.default.pivotUtilities.renderers["Heatmap"],
			"Тепловая карта по строке": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"Тепловая карта по столбцу": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.ru.js.map