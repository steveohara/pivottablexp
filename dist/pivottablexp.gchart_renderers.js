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
	// src/utils.ts
	function addSeparators(nStr, thousandsSep, decimalSep) {
		nStr += "";
		const x = nStr.split(".");
		let x1 = x[0];
		const x2 = x.length > 1 ? decimalSep + x[1] : "";
		const rgx = /(\d+)(\d{3})/;
		while (rgx.test(x1)) x1 = x1.replace(rgx, "$1" + thousandsSep + "$2");
		return x1 + x2;
	}
	function numberFormat(inputOpts) {
		const opts = jquery.default.extend({}, {
			digitsAfterDecimal: 2,
			scaler: 1,
			thousandsSep: ",",
			decimalSep: ".",
			prefix: "",
			suffix: ""
		}, inputOpts);
		return (x) => {
			if (isNaN(x) || !isFinite(x)) return "";
			const result = addSeparators((opts.scaler * x).toFixed(opts.digitsAfterDecimal), opts.thousandsSep, opts.decimalSep);
			return "" + opts.prefix + result + opts.suffix;
		};
	}
	numberFormat();
	numberFormat({ digitsAfterDecimal: 0 });
	numberFormat({
		digitsAfterDecimal: 1,
		scaler: 100,
		suffix: "%"
	});
	/** Whether the value is a number, or a string that holds one (jQuery's removed $.isNumeric) */
	function isNumeric(value) {
		return (typeof value === "number" || typeof value === "string") && !isNaN(Number(value) - parseFloat(value));
	}
	// src/gchart_renderers.ts
	var makeGoogleChart = (chartType, extraOptions) => (pivotData, inputOpts) => {
		var _opts$gchart, _opts$gchart$width, _opts$gchart2, _opts$gchart2$height;
		const opts = jquery.default.extend(true, {}, {
			localeStrings: {
				vs: "vs",
				by: "by"
			},
			gchart: {}
		}, inputOpts);
		(_opts$gchart$width = (_opts$gchart = opts.gchart).width) !== null && _opts$gchart$width !== void 0 || (_opts$gchart.width = window.innerWidth / 1.4);
		(_opts$gchart2$height = (_opts$gchart2 = opts.gchart).height) !== null && _opts$gchart2$height !== void 0 || (_opts$gchart2.height = window.innerHeight / 1.4);
		const rowKeys = pivotData.getRowKeys();
		if (rowKeys.length === 0) rowKeys.push([]);
		const colKeys = pivotData.getColKeys();
		if (colKeys.length === 0) colKeys.push([]);
		let fullAggName = pivotData.aggregatorName;
		if (pivotData.valAttrs.length) fullAggName += `(${pivotData.valAttrs.join(", ")})`;
		const headers = rowKeys.map((h) => h.join("-"));
		headers.unshift("");
		let numCharsInHAxis = 0;
		let dataArray;
		let dataTable;
		let hAxisTitle;
		let vAxisTitle;
		let title;
		if (chartType === "ScatterChart") {
			dataArray = [];
			for (const y in pivotData.tree) {
				const tree2 = pivotData.tree[y];
				for (const x in tree2) {
					const agg = tree2[x];
					dataArray.push([
						parseFloat(x),
						parseFloat(y),
						fullAggName + ": \n" + agg.format(agg.value())
					]);
				}
			}
			dataTable = new google.visualization.DataTable();
			dataTable.addColumn("number", pivotData.colAttrs.join("-"));
			dataTable.addColumn("number", pivotData.rowAttrs.join("-"));
			dataTable.addColumn({
				type: "string",
				role: "tooltip"
			});
			dataTable.addRows(dataArray);
			hAxisTitle = pivotData.colAttrs.join("-");
			vAxisTitle = pivotData.rowAttrs.join("-");
			title = "";
		} else {
			dataArray = [headers];
			for (const colKey of colKeys) {
				const row = [colKey.join("-")];
				numCharsInHAxis += row[0].length;
				for (const rowKey of rowKeys) {
					const val = pivotData.getAggregator(rowKey, colKey).value();
					if (val == null) row.push(null);
					else if (isNumeric(val)) row.push(val < 1 ? parseFloat(val.toPrecision(3)) : parseFloat(val.toFixed(3)));
					else row.push(val);
				}
				dataArray.push(row);
			}
			dataTable = google.visualization.arrayToDataTable(dataArray);
			title = vAxisTitle = fullAggName;
			hAxisTitle = pivotData.colAttrs.join("-");
			if (hAxisTitle !== "") title += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
			const groupByTitle = pivotData.rowAttrs.join("-");
			if (groupByTitle !== "") title += ` ${opts.localeStrings.by} ${groupByTitle}`;
		}
		let options = {
			title,
			hAxis: {
				title: hAxisTitle,
				slantedText: numCharsInHAxis > 50
			},
			vAxis: { title: vAxisTitle },
			tooltip: { textStyle: {
				fontName: "Arial",
				fontSize: 12
			} }
		};
		if (chartType === "ColumnChart") options.vAxis.minValue = 0;
		if (chartType === "ScatterChart") {
			options.legend = { position: "none" };
			options.chartArea = {
				width: "80%",
				height: "80%"
			};
		} else if (dataArray[0].length === 2 && dataArray[0][1] === "") options.legend = { position: "none" };
		options = jquery.default.extend(true, {}, options, opts.gchart, extraOptions);
		const result = (0, jquery.default)("<div>").css({
			width: "100%",
			height: "100%"
		});
		const wrapper = new google.visualization.ChartWrapper({
			dataTable,
			chartType,
			options
		});
		wrapper.draw(result[0]);
		result.on("dblclick", () => {
			const editor = new google.visualization.ChartEditor();
			google.visualization.events.addListener(editor, "ok", () => editor.getChartWrapper().draw(result[0]));
			editor.openDialog(wrapper);
		});
		return result;
	};
	jquery.default.pivotUtilities.gchart_renderers = {
		"Line Chart": makeGoogleChart("LineChart"),
		"Bar Chart": makeGoogleChart("ColumnChart"),
		"Stacked Bar Chart": makeGoogleChart("ColumnChart", { isStacked: true }),
		"Area Chart": makeGoogleChart("AreaChart", { isStacked: true }),
		"Scatter Chart": makeGoogleChart("ScatterChart")
	};
});

//# sourceMappingURL=pivottablexp.gchart_renderers.js.map