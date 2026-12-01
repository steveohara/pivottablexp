(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? factory(require("jquery"), require("plotly.js")) : typeof define === "function" && define.amd ? define(["jquery", "plotly.js"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.jQuery, global.Plotly));
})(this, function(jquery, plotly_js) {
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
	plotly_js = __toESM(plotly_js);
	// src/plotly_renderers.ts
	var makePlotlyChart = (traceOptions = {}, layoutOptions = {}, transpose = false) => (pivotData, inputOpts) => {
		const opts = jquery.default.extend(true, {}, {
			localeStrings: {
				vs: "vs",
				by: "by"
			},
			plotly: {},
			plotlyConfig: {}
		}, inputOpts);
		const rowKeys = pivotData.getRowKeys();
		const colKeys = pivotData.getColKeys();
		const traceKeys = transpose ? colKeys : rowKeys;
		if (traceKeys.length === 0) traceKeys.push([]);
		const datumKeys = transpose ? rowKeys : colKeys;
		if (datumKeys.length === 0) datumKeys.push([]);
		let fullAggName = pivotData.aggregatorName;
		if (pivotData.valAttrs.length) fullAggName += `(${pivotData.valAttrs.join(", ")})`;
		const data = traceKeys.map((traceKey) => {
			const values = [];
			const labels = [];
			for (const datumKey of datumKeys) {
				const val = parseFloat(pivotData.getAggregator(transpose ? datumKey : traceKey, transpose ? traceKey : datumKey).value());
				values.push(isFinite(val) ? val : null);
				labels.push(datumKey.join("-") || " ");
			}
			const trace = { name: traceKey.join("-") || fullAggName };
			if (traceOptions.type === "pie") {
				trace.values = values;
				trace.labels = labels.length > 1 ? labels : [fullAggName];
			} else {
				trace.x = transpose ? values : labels;
				trace.y = transpose ? labels : values;
			}
			return jquery.default.extend(trace, traceOptions);
		});
		let hAxisTitle;
		let groupByTitle;
		if (transpose) {
			hAxisTitle = pivotData.rowAttrs.join("-");
			groupByTitle = pivotData.colAttrs.join("-");
		} else {
			hAxisTitle = pivotData.colAttrs.join("-");
			groupByTitle = pivotData.rowAttrs.join("-");
		}
		let titleText = fullAggName;
		if (hAxisTitle !== "") titleText += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
		if (groupByTitle !== "") titleText += ` ${opts.localeStrings.by} ${groupByTitle}`;
		const layout = {
			title: titleText,
			hovermode: "closest",
			width: window.innerWidth / 1.4,
			height: window.innerHeight / 1.4 - 50
		};
		if (traceOptions.type === "pie") {
			const columns = Math.ceil(Math.sqrt(data.length));
			layout.grid = {
				columns,
				rows: Math.ceil(data.length / columns)
			};
			data.forEach((d, i) => {
				d.domain = {
					row: Math.floor(i / columns),
					column: i - columns * Math.floor(i / columns)
				};
				if (data.length > 1) d.title = d.name;
			});
			if (data[0].labels.length === 1) layout.showlegend = false;
		} else {
			layout.xaxis = {
				title: transpose ? fullAggName : null,
				automargin: true
			};
			layout.yaxis = {
				title: transpose ? null : fullAggName,
				automargin: true
			};
		}
		const result = (0, jquery.default)("<div>").appendTo((0, jquery.default)("body"));
		plotly_js.default.newPlot(result[0], data, jquery.default.extend(layout, layoutOptions, opts.plotly), opts.plotlyConfig);
		return result.detach();
	};
	var makePlotlyScatterChart = () => (pivotData, inputOpts) => {
		const opts = jquery.default.extend(true, {}, {
			localeStrings: {
				vs: "vs",
				by: "by"
			},
			plotly: {},
			plotlyConfig: {}
		}, inputOpts);
		const rowKeys = pivotData.getRowKeys();
		if (rowKeys.length === 0) rowKeys.push([]);
		const colKeys = pivotData.getColKeys();
		if (colKeys.length === 0) colKeys.push([]);
		const data = {
			x: [],
			y: [],
			text: [],
			type: "scatter",
			mode: "markers"
		};
		for (const rowKey of rowKeys) for (const colKey of colKeys) {
			const v = pivotData.getAggregator(rowKey, colKey).value();
			if (v != null) {
				data.x.push(colKey.join("-"));
				data.y.push(rowKey.join("-"));
				data.text.push(v);
			}
		}
		const layout = {
			title: pivotData.rowAttrs.join("-") + " vs " + pivotData.colAttrs.join("-"),
			hovermode: "closest",
			xaxis: {
				title: pivotData.colAttrs.join("-"),
				automargin: true
			},
			yaxis: {
				title: pivotData.rowAttrs.join("-"),
				automargin: true
			},
			width: window.innerWidth / 1.5,
			height: window.innerHeight / 1.4 - 50
		};
		const renderArea = (0, jquery.default)("<div>", { style: "display:none;" }).appendTo((0, jquery.default)("body"));
		const result = (0, jquery.default)("<div>").appendTo(renderArea);
		plotly_js.default.newPlot(result[0], [data], jquery.default.extend(layout, opts.plotly), opts.plotlyConfig);
		result.detach();
		renderArea.remove();
		return result;
	};
	jquery.default.pivotUtilities.plotly_renderers = {
		"Horizontal Bar Chart": makePlotlyChart({
			type: "bar",
			orientation: "h"
		}, { barmode: "group" }, true),
		"Horizontal Stacked Bar Chart": makePlotlyChart({
			type: "bar",
			orientation: "h"
		}, { barmode: "relative" }, true),
		"Bar Chart": makePlotlyChart({ type: "bar" }, { barmode: "group" }),
		"Stacked Bar Chart": makePlotlyChart({ type: "bar" }, { barmode: "relative" }),
		"Line Chart": makePlotlyChart(),
		"Area Chart": makePlotlyChart({ stackgroup: 1 }),
		"Scatter Chart": makePlotlyScatterChart(),
		"Multiple Pie Chart": makePlotlyChart({
			type: "pie",
			scalegroup: 1,
			hoverinfo: "label+value",
			textinfo: "none"
		}, {}, true)
	};
});

//# sourceMappingURL=pivottablexp.plotly_renderers.js.map