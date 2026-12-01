(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? factory(require("c3"), require("jquery")) : typeof define === "function" && define.amd ? define(["c3", "jquery"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.c3, global.jQuery));
})(this, function(c3, jquery) {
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
	c3 = __toESM(c3);
	jquery = __toESM(jquery);
	// src/c3_renderers.ts
	var colorPattern = [
		"#3366cc",
		"#dc3912",
		"#ff9900",
		"#109618",
		"#990099",
		"#0099c6",
		"#dd4477",
		"#66aa00",
		"#b82e2e",
		"#316395",
		"#994499",
		"#22aa99",
		"#aaaa11",
		"#6633cc",
		"#e67300",
		"#8b0707",
		"#651067",
		"#329262",
		"#5574a6",
		"#3b3eac"
	];
	function buildScatterData(pivotData, rowKeys, colKeys) {
		const scatterData = {
			x: {},
			y: {},
			t: {}
		};
		for (const rowKey of rowKeys) for (const colKey of colKeys) {
			var _scatterData$x, _scatterData$x$series, _vals$, _scatterData$y, _scatterData$y$series, _vals$2, _vals$3, _vals$4, _scatterData$t, _scatterData$t$series, _scatterData$t$series2, _scatterData$t$series3;
			const agg = pivotData.getAggregator(rowKey, colKey);
			if (agg.value() == null) continue;
			const vals = rowKey.concat(colKey);
			const series = vals.slice(2).join("-") || "series";
			((_scatterData$x$series = (_scatterData$x = scatterData.x)[series]) !== null && _scatterData$x$series !== void 0 ? _scatterData$x$series : _scatterData$x[series] = []).push((_vals$ = vals[1]) !== null && _vals$ !== void 0 ? _vals$ : 0);
			((_scatterData$y$series = (_scatterData$y = scatterData.y)[series]) !== null && _scatterData$y$series !== void 0 ? _scatterData$y$series : _scatterData$y[series] = []).push((_vals$2 = vals[0]) !== null && _vals$2 !== void 0 ? _vals$2 : 0);
			const y = (_vals$3 = vals[0]) !== null && _vals$3 !== void 0 ? _vals$3 : 0;
			const x = (_vals$4 = vals[1]) !== null && _vals$4 !== void 0 ? _vals$4 : 0;
			(_scatterData$t$series = (_scatterData$t = scatterData.t)[series]) !== null && _scatterData$t$series !== void 0 || (_scatterData$t[series] = {});
			(_scatterData$t$series3 = (_scatterData$t$series2 = scatterData.t[series])[x]) !== null && _scatterData$t$series3 !== void 0 || (_scatterData$t$series2[x] = {});
			scatterData.t[series][x][y] = agg.value();
		}
		return scatterData;
	}
	var makeC3Chart = (chartOpts = {}) => (pivotData, inputOpts) => {
		var _opts$c, _opts$c$size, _opts$c3$size, _opts$c3$size$width, _opts$c3$size2, _opts$c3$size2$height, _chartOpts$type, _chartOpts$horizontal, _chartOpts$stacked;
		const opts = jquery.default.extend(true, {}, {
			localeStrings: {
				vs: "vs",
				by: "by"
			},
			c3: {}
		}, inputOpts);
		(_opts$c$size = (_opts$c = opts.c3).size) !== null && _opts$c$size !== void 0 || (_opts$c.size = {});
		(_opts$c3$size$width = (_opts$c3$size = opts.c3.size).width) !== null && _opts$c3$size$width !== void 0 || (_opts$c3$size.width = window.innerWidth / 1.4);
		(_opts$c3$size2$height = (_opts$c3$size2 = opts.c3.size).height) !== null && _opts$c3$size2$height !== void 0 || (_opts$c3$size2.height = window.innerHeight / 1.4 - 50);
		const type = (_chartOpts$type = chartOpts.type) !== null && _chartOpts$type !== void 0 ? _chartOpts$type : "line";
		const horizontal = (_chartOpts$horizontal = chartOpts.horizontal) !== null && _chartOpts$horizontal !== void 0 ? _chartOpts$horizontal : false;
		const stacked = (_chartOpts$stacked = chartOpts.stacked) !== null && _chartOpts$stacked !== void 0 ? _chartOpts$stacked : false;
		const rowKeys = pivotData.getRowKeys();
		if (rowKeys.length === 0) rowKeys.push([]);
		const colKeys = pivotData.getColKeys();
		if (colKeys.length === 0) colKeys.push([]);
		let headers = colKeys.map((h) => h.join("-"));
		let rotationAngle = 0;
		let fullAggName = pivotData.aggregatorName;
		if (pivotData.valAttrs.length) fullAggName += `(${pivotData.valAttrs.join(", ")})`;
		let vAxisTitle;
		let hAxisTitle;
		let groupByTitle;
		let titleText;
		let scatterData = {
			x: {},
			y: {},
			t: {}
		};
		const columns = [];
		if (type === "scatter") {
			var _attrs$, _attrs$2;
			scatterData = buildScatterData(pivotData, rowKeys, colKeys);
			const attrs = pivotData.rowAttrs.concat(pivotData.colAttrs);
			vAxisTitle = (_attrs$ = attrs[0]) !== null && _attrs$ !== void 0 ? _attrs$ : "";
			hAxisTitle = (_attrs$2 = attrs[1]) !== null && _attrs$2 !== void 0 ? _attrs$2 : "";
			groupByTitle = attrs.slice(2).join("-");
			titleText = vAxisTitle;
			if (hAxisTitle !== "") titleText += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
			if (groupByTitle !== "") titleText += ` ${opts.localeStrings.by} ${groupByTitle}`;
		} else {
			if (headers.reduce((n, x) => n + x.length, 0) > 50) rotationAngle = 45;
			for (const rowKey of rowKeys) {
				const rowHeader = rowKey.join("-");
				const row = [rowHeader === "" ? fullAggName : rowHeader];
				for (const colKey of colKeys) {
					const val = parseFloat(pivotData.getAggregator(rowKey, colKey).value());
					row.push(isFinite(val) ? val : null);
				}
				columns.push(row);
			}
			vAxisTitle = fullAggName;
			if (horizontal) {
				hAxisTitle = pivotData.rowAttrs.join("-");
				groupByTitle = pivotData.colAttrs.join("-");
			} else {
				hAxisTitle = pivotData.colAttrs.join("-");
				groupByTitle = pivotData.rowAttrs.join("-");
			}
			titleText = fullAggName;
			if (hAxisTitle !== "") titleText += ` ${opts.localeStrings.vs} ${hAxisTitle}`;
			if (groupByTitle !== "") titleText += ` ${opts.localeStrings.by} ${groupByTitle}`;
		}
		const title = (0, jquery.default)("<p>", { style: "text-align: center; font-weight: bold" });
		title.text(titleText);
		const formatter = pivotData.getAggregator([], []).format;
		let params = {
			axis: {
				rotated: horizontal,
				y: {
					label: vAxisTitle,
					tick: {}
				},
				x: {
					label: hAxisTitle,
					tick: {
						rotate: rotationAngle,
						multiline: false
					}
				}
			},
			data: {
				type,
				order: null
			},
			tooltip: { grouped: false },
			color: { pattern: colorPattern }
		};
		params = jquery.default.extend(true, {}, params, opts.c3);
		if (type === "scatter") {
			const xs = {};
			let numSeries = 0;
			const dataColumns = [];
			for (const s in scatterData.x) {
				numSeries += 1;
				xs[s] = s + "_x";
				dataColumns.push([s + "_x"].concat(scatterData.x[s]));
				dataColumns.push([s].concat(scatterData.y[s]));
			}
			params.data.xs = xs;
			params.data.columns = dataColumns;
			params.axis.x.tick = { fit: false };
			if (numSeries === 1) params.legend = { show: false };
			params.tooltip.format = {
				title: () => fullAggName,
				name: () => "",
				value: (_a, _b, _c, _d, e) => {
					const { name: series, value: y, x } = e[0];
					return formatter(scatterData.t[series][x][y]);
				}
			};
		} else {
			var _params$axis$y$tick, _params$axis$y$tick$f;
			params.axis.x.type = "category";
			(_params$axis$y$tick$f = (_params$axis$y$tick = params.axis.y.tick).format) !== null && _params$axis$y$tick$f !== void 0 || (_params$axis$y$tick.format = (v) => formatter(v));
			params.tooltip.format = { value: (v) => formatter(v) };
			if (horizontal) {
				let categories = columns.map((c) => c.shift());
				if (categories.length === 1 && categories[0] === fullAggName) categories = [""];
				params.axis.x.categories = categories;
				if (headers.length === 1 && headers[0] === "") headers = [fullAggName];
				columns.unshift(headers);
				params.data.rows = columns;
			} else {
				params.axis.x.categories = headers;
				params.data.columns = columns;
			}
		}
		if (stacked) params.data.groups = [(horizontal ? colKeys : rowKeys).map((x) => x.join("-"))];
		const renderArea = (0, jquery.default)("<div>", { style: "display:none;" }).appendTo((0, jquery.default)("body"));
		const result = (0, jquery.default)("<div>").appendTo(renderArea);
		params.bindto = result[0];
		c3.default.generate(params);
		result.detach();
		renderArea.remove();
		return (0, jquery.default)("<div>").append(title, result);
	};
	jquery.default.pivotUtilities.c3_renderers = {
		"Horizontal Bar Chart": makeC3Chart({
			type: "bar",
			horizontal: true
		}),
		"Horizontal Stacked Bar Chart": makeC3Chart({
			type: "bar",
			stacked: true,
			horizontal: true
		}),
		"Bar Chart": makeC3Chart({ type: "bar" }),
		"Stacked Bar Chart": makeC3Chart({
			type: "bar",
			stacked: true
		}),
		"Line Chart": makeC3Chart(),
		"Area Chart": makeC3Chart({
			type: "area",
			stacked: true
		}),
		"Scatter Chart": makeC3Chart({ type: "scatter" })
	};
});

//# sourceMappingURL=pivottablexp.c3_renderers.js.map