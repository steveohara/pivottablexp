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
	// src/locales/jp.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var jpFmt = nf({
		thousandsSep: ",",
		decimalSep: "."
	});
	var jpFmtInt = nf({
		digitsAfterDecimal: 0,
		thousandsSep: ",",
		decimalSep: "."
	});
	var jpFmtPct = nf({
		digitsAfterDecimal: 1,
		scaler: 100,
		suffix: "%",
		thousandsSep: ",",
		decimalSep: "."
	});
	jquery.default.pivotUtilities.locales.ja = {
		localeStrings: {
			renderError: "描画処理でエラーが発生しました。",
			computeError: "処理中にエラーが発生しました。",
			uiRenderError: "表示処理中にエラーが発生しました。",
			selectAll: "全選択",
			selectNone: "選択解除",
			tooMany: "項目が多すぎます",
			filterResults: "項目を検索する",
			totals: "合計",
			vs: "vs",
			by: "per",
			apply: "適用する",
			cancel: "キャンセル",
			tipSelectAll: "表示されているすべての値にチェックを入れます",
			tipSelectNone: "表示されているすべての値のチェックを外します",
			tipApply: "フィルターを適用して閉じます",
			tipCancel: "変更を破棄して閉じます",
			tipRows: "行",
			tipColumns: "列",
			tipOrderByName: "名前順（A から Z）",
			tipOrderByTotalUp: "合計の昇順",
			tipOrderByTotalDown: "合計の降順",
			tipOrderChange: "クリックして並べ替えを変更します",
			tipToggleControls: "コントロールの表示/非表示",
			tipRowTotals: "合計が式に一致する行のみ表示します",
			tipColumnFilter: "この列の値が式に一致する行のみ表示します",
			tipExport: "現在のフィルターを適用した、表示どおりの表をダウンロードします"
		},
		aggregators: {
			件数: tpl.count(jpFmtInt),
			"件数（ユニーク）": tpl.countUnique(jpFmtInt),
			"ユニーク値を表示 (CSV)": tpl.listUnique(", "),
			合計: tpl.sum(jpFmt),
			"合計（整数）": tpl.sum(jpFmtInt),
			平均: tpl.average(jpFmt),
			最小: tpl.min(jpFmt),
			最大: tpl.max(jpFmt),
			選択２項目の比率: tpl.sumOverSum(jpFmt),
			"選択２項目の比率（上限80%）": tpl.sumOverSumBound80(true, jpFmt),
			"選択２項目の比率（下限80%）": tpl.sumOverSumBound80(false, jpFmt),
			合計割合: tpl.fractionOf(tpl.sum(), "total", jpFmtPct),
			"合計割合（行）": tpl.fractionOf(tpl.sum(), "row", jpFmtPct),
			"合計割合（列）": tpl.fractionOf(tpl.sum(), "col", jpFmtPct),
			件数割合: tpl.fractionOf(tpl.count(), "total", jpFmtPct),
			"件数割合（行）": tpl.fractionOf(tpl.count(), "row", jpFmtPct),
			"件数割合（列）": tpl.fractionOf(tpl.count(), "col", jpFmtPct)
		},
		renderers: {
			表: jquery.default.pivotUtilities.renderers["Table"],
			"表（棒グラフ）": jquery.default.pivotUtilities.renderers["Table Barchart"],
			ヒートマップ: jquery.default.pivotUtilities.renderers["Heatmap"],
			"ヒートマップ（行）": jquery.default.pivotUtilities.renderers["Row Heatmap"],
			"ヒートマップ（列）": jquery.default.pivotUtilities.renderers["Col Heatmap"]
		}
	};
});

//# sourceMappingURL=pivottablexp.jp.js.map