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
	// src/locales/zh.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var r = jquery.default.pivotUtilities.renderers;
	var gcr = jquery.default.pivotUtilities.gchart_renderers;
	var d3r = jquery.default.pivotUtilities.d3_renderers;
	var c3r = jquery.default.pivotUtilities.c3_renderers;
	var frFmt = nf({
		thousandsSep: ",",
		decimalSep: "."
	});
	var frFmtInt = nf({
		digitsAfterDecimal: 0,
		thousandsSep: ",",
		decimalSep: "."
	});
	var frFmtPct = nf({
		digitsAfterDecimal: 2,
		scaler: 100,
		suffix: "%",
		thousandsSep: ",",
		decimalSep: "."
	});
	jquery.default.pivotUtilities.locales.zh = {
		localeStrings: {
			renderError: "展示结果时出错。",
			computeError: "计算结果时出错。",
			uiRenderError: "展示界面时出错。",
			selectAll: "选择全部",
			selectNone: "全部不选",
			tooMany: "(因数据过多而无法列出)",
			filterResults: "输入值帮助筛选",
			totals: "合计",
			vs: "于",
			by: "分组于",
			tipSelectAll: "勾选所有显示的值",
			tipSelectNone: "取消勾选所有显示的值",
			tipApply: "应用筛选并关闭",
			tipCancel: "放弃更改并关闭",
			tipRows: "行",
			tipColumns: "列",
			tipOrderByName: "按名称排序，A 到 Z",
			tipOrderByTotalUp: "按合计排序，从低到高",
			tipOrderByTotalDown: "按合计排序，从高到低",
			tipOrderChange: "点击以更改排序",
			tipToggleControls: "显示/隐藏控件",
			tipRowTotals: "仅显示合计满足表达式的行",
			tipColumnFilter: "仅显示此列中的值满足表达式的行",
			tipExport: "按当前显示的样子下载表格，包含当前筛选条件"
		},
		aggregators: {
			频数: tpl.count(frFmtInt),
			非重复值的个数: tpl.countUnique(frFmtInt),
			列出非重复值: tpl.listUnique(", "),
			求和: tpl.sum(frFmt),
			求和后取整: tpl.sum(frFmtInt),
			平均值: tpl.average(frFmt),
			中位数: tpl.median(frFmt),
			方差: tpl.var(1, frFmt),
			样本标准偏差: tpl.stdev(1, frFmt),
			最小值: tpl.min(frFmt),
			最大值: tpl.max(frFmt),
			第一: tpl.first(frFmt),
			最后: tpl.last(frFmt),
			两和之比: tpl.sumOverSum(frFmt),
			"二项分布：置信度为80%时的区间上限": tpl.sumOverSumBound80(true, frFmt),
			"二项分布：置信度为80%时的区间下限": tpl.sumOverSumBound80(false, frFmt),
			和在总计中的比例: tpl.fractionOf(tpl.sum(), "total", frFmtPct),
			和在行合计中的比例: tpl.fractionOf(tpl.sum(), "row", frFmtPct),
			和在列合计中的比例: tpl.fractionOf(tpl.sum(), "col", frFmtPct),
			频数在总计中的比例: tpl.fractionOf(tpl.count(), "total", frFmtPct),
			频数在行合计中的比例: tpl.fractionOf(tpl.count(), "row", frFmtPct),
			频数在列合计中的比例: tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			表格: r["Table"],
			表格内柱状图: r["Table Barchart"],
			热图: r["Heatmap"],
			行热图: r["Row Heatmap"],
			列热图: r["Col Heatmap"]
		}
	};
	if (gcr) {
		jquery.default.pivotUtilities.locales.zh.gchart_renderers = {
			"折线图(g)": gcr["Line Chart"],
			"柱形图(g)": gcr["Bar Chart"],
			"堆栈柱形图(g)": gcr["Stacked Bar Chart"],
			"面积图(g)": gcr["Area Chart"]
		};
		jquery.default.pivotUtilities.locales.zh.renderers = jquery.default.extend(jquery.default.pivotUtilities.locales.zh.renderers, jquery.default.pivotUtilities.locales.zh.gchart_renderers);
	}
	if (d3r) {
		jquery.default.pivotUtilities.locales.zh.d3_renderers = { 树图: d3r["Treemap"] };
		jquery.default.pivotUtilities.locales.zh.renderers = jquery.default.extend(jquery.default.pivotUtilities.locales.zh.renderers, jquery.default.pivotUtilities.locales.zh.d3_renderers);
	}
	if (c3r) {
		jquery.default.pivotUtilities.locales.zh.c3_renderers = {
			折线图: c3r["Line Chart"],
			柱形图: c3r["Bar Chart"],
			堆栈柱形图: c3r["Stacked Bar Chart"],
			面积图: c3r["Area Chart"],
			散点图: c3r["Scatter Chart"]
		};
		jquery.default.pivotUtilities.locales.zh.renderers = jquery.default.extend(jquery.default.pivotUtilities.locales.zh.renderers, jquery.default.pivotUtilities.locales.zh.c3_renderers);
	}
});

//# sourceMappingURL=pivottablexp.zh.js.map