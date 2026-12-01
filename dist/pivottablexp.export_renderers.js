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
	// src/export_renderers.ts
	jquery.default.pivotUtilities.export_renderers = { "TSV Export"(pivotData) {
		const rowKeys = pivotData.getRowKeys();
		if (rowKeys.length === 0) rowKeys.push([]);
		const colKeys = pivotData.getColKeys();
		if (colKeys.length === 0) colKeys.push([]);
		const { rowAttrs } = pivotData;
		const result = [];
		const header = [...rowAttrs];
		if (colKeys.length === 1 && colKeys[0].length === 0) header.push(pivotData.aggregatorName);
		else for (const colKey of colKeys) header.push(colKey.join("-"));
		result.push(header);
		for (const rowKey of rowKeys) {
			const row = [...rowKey];
			for (const colKey of colKeys) {
				const agg = pivotData.getAggregator(rowKey, colKey);
				row.push(agg.value() != null ? agg.value() : "");
			}
			result.push(row);
		}
		const text = result.map((r) => r.join("	") + "\n").join("");
		return (0, jquery.default)("<textarea>").text(text).css({
			width: (0, jquery.default)(window).width() / 2 + "px",
			height: (0, jquery.default)(window).height() / 2 + "px"
		});
	} };
});

//# sourceMappingURL=pivottablexp.export_renderers.js.map