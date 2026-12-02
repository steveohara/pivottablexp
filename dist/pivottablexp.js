(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? factory(exports, require("jquery")) : typeof define === "function" && define.amd ? define(["exports", "jquery"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.pivottablexp = {}, global.jQuery));
})(this, function(exports, jquery) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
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
	/**
	* An empty object for looking things up by text that comes from the data. It has no prototype, so a value
	* called "constructor" or "toString" is not mistaken for one of the properties that every object has.
	*/
	function dictionary() {
		return Object.create(null);
	}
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
	var usFmt = numberFormat();
	var usFmtInt = numberFormat({ digitsAfterDecimal: 0 });
	var usFmtPct = numberFormat({
		digitsAfterDecimal: 1,
		scaler: 100,
		suffix: "%"
	});
	var rd = /\d/;
	var rz = /^0/;
	var isDigit = (code) => code >= 48 && code <= 57;
	/** Where the run of digits, or the run of other characters, that begins at i ends */
	function chunkEnd(text, i) {
		const digits = isDigit(text.charCodeAt(i));
		let end = i + 1;
		while (end < text.length && isDigit(text.charCodeAt(end)) === digits) end++;
		return end;
	}
	var naturalSort = (as, bs) => {
		if (bs != null && as == null) return -1;
		if (as != null && bs == null) return 1;
		if (typeof as === "number" && isNaN(as)) return -1;
		if (typeof bs === "number" && isNaN(bs)) return 1;
		const nas = +as;
		const nbs = +bs;
		if (nas < nbs) return -1;
		if (nas > nbs) return 1;
		if (typeof as === "number" && typeof bs !== "number") return -1;
		if (typeof bs === "number" && typeof as !== "number") return 1;
		if (typeof as === "number" && typeof bs === "number") return 0;
		if (isNaN(nbs) && !isNaN(nas)) return -1;
		if (isNaN(nas) && !isNaN(nbs)) return 1;
		const a = String(as);
		const b = String(bs);
		if (a === b) return 0;
		if (!rd.test(a) || !rd.test(b)) return a > b ? 1 : -1;
		let i = 0;
		let j = 0;
		while (i < a.length && j < b.length) {
			const iEnd = chunkEnd(a, i);
			const jEnd = chunkEnd(b, j);
			if (iEnd - i === jEnd - j) {
				let same = true;
				for (let k = 0; same && k < iEnd - i; k++) same = a.charCodeAt(i + k) === b.charCodeAt(j + k);
				if (same) {
					i = iEnd;
					j = jEnd;
					continue;
				}
			}
			const a1 = a.slice(i, iEnd);
			const b1 = b.slice(j, jEnd);
			if (isDigit(a1.charCodeAt(0)) && isDigit(b1.charCodeAt(0))) return Number(a1.replace(rz, ".0")) - Number(b1.replace(rz, ".0"));
			return a1 > b1 ? 1 : -1;
		}
		let aLeft = 0;
		while (i < a.length) {
			i = chunkEnd(a, i);
			aLeft++;
		}
		let bLeft = 0;
		while (j < b.length) {
			j = chunkEnd(b, j);
			bLeft++;
		}
		return aLeft - bLeft;
	};
	/** A sorter that puts the given values first, in the given order, and everything else after them */
	function sortAs(order) {
		const mapping = dictionary();
		const lowerMapping = dictionary();
		order.forEach((x, i) => {
			mapping[x] = i;
			if (typeof x === "string") lowerMapping[x.toLowerCase()] = i;
		});
		return (a, b) => {
			if (mapping[a] != null && mapping[b] != null) return mapping[a] - mapping[b];
			if (mapping[a] != null) return -1;
			if (mapping[b] != null) return 1;
			if (lowerMapping[a] != null && lowerMapping[b] != null) return lowerMapping[a] - lowerMapping[b];
			if (lowerMapping[a] != null) return -1;
			if (lowerMapping[b] != null) return 1;
			return naturalSort(a, b);
		};
	}
	/** The sorter configured for an attribute, naturalSort by default */
	function getSort(sorters, attr) {
		if (sorters != null) {
			if (typeof sorters === "function") {
				const sort = sorters(attr);
				if (typeof sort === "function") return sort;
			} else if (sorters[attr] != null) return sorters[attr];
		}
		return naturalSort;
	}
	/** Whether the value is a number, or a string that holds one (jQuery's removed $.isNumeric) */
	function isNumeric(value) {
		return (typeof value === "number" || typeof value === "string") && !isNaN(Number(value) - parseFloat(value));
	}
	// src/aggregators.ts
	var count = (formatter = usFmtInt) => () => () => {
		let n = 0;
		return {
			push() {
				n++;
			},
			value: () => n,
			format: formatter
		};
	};
	var uniques = (fn, formatter = usFmtInt) => ([attr] = []) => () => {
		const uniq = [];
		const seen = /* @__PURE__ */ new Set();
		return {
			push(record) {
				const value = record[attr];
				if (seen.has(value)) return;
				seen.add(value);
				uniq.push(value);
			},
			value: () => fn(uniq),
			format: formatter,
			numInputs: attr != null ? 0 : 1
		};
	};
	var sum = (formatter = usFmt) => ([attr] = []) => () => {
		let total = 0;
		return {
			push(record) {
				if (!isNaN(parseFloat(record[attr]))) total += parseFloat(record[attr]);
			},
			value: () => total,
			format: formatter,
			numInputs: attr != null ? 0 : 1
		};
	};
	var extremes = (mode, formatter = usFmt) => ([attr] = []) => (data) => {
		let val = null;
		const sorter = getSort(data === null || data === void 0 ? void 0 : data.sorters, attr);
		return {
			push(record) {
				var _val2, _val3;
				let x = record[attr];
				if (mode === "min" || mode === "max") {
					var _val;
					x = parseFloat(x);
					if (!isNaN(x)) val = Math[mode](x, (_val = val) !== null && _val !== void 0 ? _val : x);
				}
				if (mode === "first" && sorter(x, (_val2 = val) !== null && _val2 !== void 0 ? _val2 : x) <= 0) val = x;
				if (mode === "last" && sorter(x, (_val3 = val) !== null && _val3 !== void 0 ? _val3 : x) >= 0) val = x;
			},
			value: () => val,
			format: (x) => isNaN(x) ? x : formatter(x),
			numInputs: attr != null ? 0 : 1
		};
	};
	var quantile = (q, formatter = usFmt) => ([attr] = []) => () => {
		const vals = [];
		let sorted = true;
		return {
			push(record) {
				const x = parseFloat(record[attr]);
				if (isNaN(x)) return;
				vals.push(x);
				sorted = false;
			},
			value() {
				if (vals.length === 0) return null;
				if (!sorted) {
					vals.sort((a, b) => a - b);
					sorted = true;
				}
				const i = (vals.length - 1) * q;
				return (vals[Math.floor(i)] + vals[Math.ceil(i)]) / 2;
			},
			format: formatter,
			numInputs: attr != null ? 0 : 1
		};
	};
	var runningStat = (mode = "mean", ddof = 1, formatter = usFmt) => ([attr] = []) => () => {
		let n = 0;
		let m = 0;
		let s = 0;
		return {
			push(record) {
				const x = parseFloat(record[attr]);
				if (isNaN(x)) return;
				n += 1;
				if (n === 1) m = x;
				else {
					const mNew = m + (x - m) / n;
					s = s + (x - m) * (x - mNew);
					m = mNew;
				}
			},
			value() {
				if (mode === "mean") return n === 0 ? NaN : m;
				if (n <= ddof) return 0;
				return mode === "var" ? s / (n - ddof) : Math.sqrt(s / (n - ddof));
			},
			format: formatter,
			numInputs: attr != null ? 0 : 1
		};
	};
	/** Shared by the aggregators that need two attributes, a numerator and a denominator */
	var ratioAccumulator = (num, denom) => {
		let sumNum = 0;
		let sumDenom = 0;
		return {
			push(record) {
				if (!isNaN(parseFloat(record[num]))) sumNum += parseFloat(record[num]);
				if (!isNaN(parseFloat(record[denom]))) sumDenom += parseFloat(record[denom]);
			},
			get sumNum() {
				return sumNum;
			},
			get sumDenom() {
				return sumDenom;
			}
		};
	};
	var sumOverSum = (formatter = usFmt) => ([num, denom] = []) => () => {
		const acc = ratioAccumulator(num, denom);
		return {
			push: acc.push,
			value: () => acc.sumNum / acc.sumDenom,
			format: formatter,
			numInputs: num != null && denom != null ? 0 : 2
		};
	};
	var sumOverSumBound80 = (upper = true, formatter = usFmt) => ([num, denom] = []) => () => {
		const acc = ratioAccumulator(num, denom);
		return {
			push: acc.push,
			value() {
				const { sumNum, sumDenom } = acc;
				const sign = upper ? 1 : -1;
				return (.821187207574908 / sumDenom + sumNum / sumDenom + 1.2815515655446004 * sign * Math.sqrt(.410593603787454 / (sumDenom * sumDenom) + sumNum * (1 - sumNum / sumDenom) / (sumDenom * sumDenom))) / (1 + 1.642374415149816 / sumDenom);
			},
			format: formatter,
			numInputs: num != null && denom != null ? 0 : 2
		};
	};
	var fractionOf = (wrapped, type = "total", formatter = usFmtPct) => (...x) => {
		const make = wrapped(...x);
		let numInputs;
		let numInputsKnown = false;
		return (data, rowKey, colKey) => {
			const inner = make(data, rowKey, colKey);
			if (!numInputsKnown) {
				numInputs = make().numInputs;
				numInputsKnown = true;
			}
			return {
				inner,
				push: (record) => inner.push(record),
				format: formatter,
				value() {
					const selector = type === "total" ? [[], []] : type === "row" ? [rowKey, []] : [[], colKey];
					const denominator = data.getAggregator(...selector);
					return inner.value() / denominator.inner.value();
				},
				numInputs
			};
		};
	};
	/** Builders of aggregators: call one with its parameters to get an entry for the aggregators option */
	var aggregatorTemplates = {
		count,
		uniques,
		sum,
		extremes,
		quantile,
		runningStat,
		sumOverSum,
		sumOverSumBound80,
		fractionOf,
		countUnique: (f) => uniques((x) => x.length, f),
		listUnique: (s) => uniques((x) => x.sort(naturalSort).join(s), (x) => x),
		max: (f) => extremes("max", f),
		min: (f) => extremes("min", f),
		first: (f) => extremes("first", f),
		last: (f) => extremes("last", f),
		median: (f) => quantile(.5, f),
		average: (f) => runningStat("mean", 1, f),
		var: (ddof, f) => runningStat("var", ddof, f),
		stdev: (ddof, f) => runningStat("stdev", ddof, f)
	};
	var tpl = aggregatorTemplates;
	var aggregators = {
		Count: tpl.count(usFmtInt),
		"Count Unique Values": tpl.countUnique(usFmtInt),
		"List Unique Values": tpl.listUnique(", "),
		Sum: tpl.sum(usFmt),
		"Integer Sum": tpl.sum(usFmtInt),
		Average: tpl.average(usFmt),
		Median: tpl.median(usFmt),
		"Sample Variance": tpl.var(1, usFmt),
		"Sample Standard Deviation": tpl.stdev(1, usFmt),
		Minimum: tpl.min(usFmt),
		Maximum: tpl.max(usFmt),
		First: tpl.first(usFmt),
		Last: tpl.last(usFmt),
		"Sum over Sum": tpl.sumOverSum(usFmt),
		"80% Upper Bound": tpl.sumOverSumBound80(true, usFmt),
		"80% Lower Bound": tpl.sumOverSumBound80(false, usFmt),
		"Sum as Fraction of Total": tpl.fractionOf(tpl.sum(), "total", usFmtPct),
		"Sum as Fraction of Rows": tpl.fractionOf(tpl.sum(), "row", usFmtPct),
		"Sum as Fraction of Columns": tpl.fractionOf(tpl.sum(), "col", usFmtPct),
		"Count as Fraction of Total": tpl.fractionOf(tpl.count(), "total", usFmtPct),
		"Count as Fraction of Rows": tpl.fractionOf(tpl.count(), "row", usFmtPct),
		"Count as Fraction of Columns": tpl.fractionOf(tpl.count(), "col", usFmtPct)
	};
	// src/derivers.ts
	var mthNamesEn = [
		"Jan",
		"Feb",
		"Mar",
		"Apr",
		"May",
		"Jun",
		"Jul",
		"Aug",
		"Sep",
		"Oct",
		"Nov",
		"Dec"
	];
	var dayNamesEn = [
		"Sun",
		"Mon",
		"Tue",
		"Wed",
		"Thu",
		"Fri",
		"Sat"
	];
	var zeroPad = (n) => ("0" + n).slice(-2);
	/** Functions that create derived attributes, to be used as values of the derivedAttributes option */
	var derivers = {
		/** Bins a numeric attribute into bins of the given width */
		bin(col, binWidth) {
			return (record) => record[col] - record[col] % binWidth;
		},
		/**
		* Formats a date attribute: %y year, %m month number, %n month name, %d day of month,
		* %w day name, %x day of week number, %H hours, %M minutes, %S seconds
		*/
		dateFormat(col, formatString, utcOutput = false, mthNames = mthNamesEn, dayNames = dayNamesEn) {
			return (record) => {
				const date = new Date(Date.parse(record[col]));
				if (isNaN(date.getTime())) return "";
				const get = (part) => utcOutput ? date[`getUTC${part}`]() : date[`get${part}`]();
				return formatString.replace(/%(.)/g, (_m, p) => {
					switch (p) {
						case "y": return get("FullYear");
						case "m": return zeroPad(get("Month") + 1);
						case "n": return mthNames[get("Month")];
						case "d": return zeroPad(get("Date"));
						case "w": return dayNames[get("Day")];
						case "x": return get("Day");
						case "H": return zeroPad(get("Hours"));
						case "M": return zeroPad(get("Minutes"));
						case "S": return zeroPad(get("Seconds"));
						default: return "%" + p;
					}
				});
			};
		}
	};
	// src/postprocess.ts
	/**
	* The cells in scope that have a numeric value, each read once.
	* The cells are read from the NodeList itself: jQuery's own find() spreads the matches into a function
	* call, which throws a RangeError (the stack is exceeded) once there are about 125,000 of them.
	*/
	function numericCells(table, scope) {
		const found = [];
		for (const root of table.get()) {
			const cells = root.querySelectorAll(scope);
			for (let i = 0; i < cells.length; i++) {
				const el = cells[i];
				const x = (0, jquery.default)(el).data("value");
				if (x != null && isFinite(x)) found.push({
					x,
					el
				});
			}
		}
		return found;
	}
	/**
	* Sorts the cells into one list for each row (or column), using the number in their class name
	* ("row3", "col0"). There is a list for every index below count, empty if no cell has it, and a cell
	* with a larger index is left out. One pass: searching the table for each index in turn would take
	* time in proportion to the square of the number of rows.
	*/
	function groupByIndex(cells, axis, count) {
		const groups = Array.from({ length: Math.max(0, count) || 0 }, () => []);
		const pattern = new RegExp(`(?:^|\\s)${axis}(\\d+)(?:\\s|$)`);
		for (const cell of cells) {
			var _groups$Number;
			const found = pattern.exec(cell.el.className);
			if (found) (_groups$Number = groups[Number(found[1])]) === null || _groups$Number === void 0 || _groups$Number.push(cell);
		}
		return groups;
	}
	/** The smallest and largest of the values (Math.min(...values) fails on a long list) */
	function extent(values) {
		let min = 1e400;
		let max = -1e400;
		for (const x of values) {
			if (x < min) min = x;
			if (x > max) max = x;
		}
		return {
			min,
			max
		};
	}
	jquery.default.fn.heatmap = function(scope = "heatmap", opts) {
		var _opts$heatmap$colorSc, _opts$heatmap;
		const numRows = this.data("numrows");
		const numCols = this.data("numcols");
		const colorScaleGenerator = (_opts$heatmap$colorSc = opts === null || opts === void 0 || (_opts$heatmap = opts.heatmap) === null || _opts$heatmap === void 0 ? void 0 : _opts$heatmap.colorScaleGenerator) !== null && _opts$heatmap$colorSc !== void 0 ? _opts$heatmap$colorSc : ((values) => {
			const { min, max } = extent(values);
			return (x) => {
				const nonRed = 255 - Math.round(255 * (x - min) / (max - min));
				return `rgb(255,${nonRed},${nonRed})`;
			};
		});
		const heatmapper = (cells) => {
			const colorScale = colorScaleGenerator(cells.map((cell) => cell.x));
			for (const { x, el } of cells) el.style.backgroundColor = colorScale(x);
		};
		switch (scope) {
			case "heatmap":
				heatmapper(numericCells(this, ".pvtVal"));
				break;
			case "rowheatmap":
				groupByIndex(numericCells(this, ".pvtVal"), "row", numRows).forEach(heatmapper);
				break;
			case "colheatmap": groupByIndex(numericCells(this, ".pvtVal"), "col", numCols).forEach(heatmapper);
		}
		heatmapper(numericCells(this, ".pvtTotal.rowTotal"));
		heatmapper(numericCells(this, ".pvtTotal.colTotal"));
		return this;
	};
	jquery.default.fn.barchart = function() {
		const numRows = this.data("numrows");
		const barcharter = (cells) => {
			const { min, max: highest } = extent(cells.map((cell) => cell.x));
			const max = highest < 0 ? 0 : highest;
			let range = max;
			if (min < 0) range = max - min;
			const scaler = (x) => 100 * x / (1.4 * range);
			for (const { x: value, el } of cells) {
				let x = value;
				let bgColor = "gray";
				let bBase = 0;
				if (min < 0) bBase = scaler(-min);
				if (x < 0) {
					bBase += scaler(x);
					bgColor = "darkred";
					x = -x;
				}
				const bar = document.createElement("div");
				Object.assign(bar.style, {
					position: "absolute",
					bottom: bBase + "%",
					left: "0",
					right: "0",
					height: scaler(x) + "%",
					backgroundColor: bgColor
				});
				const label = document.createElement("div");
				label.textContent = el.textContent;
				Object.assign(label.style, {
					position: "relative",
					paddingLeft: "5px",
					paddingRight: "5px"
				});
				const wrapper = document.createElement("div");
				Object.assign(wrapper.style, {
					position: "relative",
					height: "55px"
				});
				wrapper.append(bar, label);
				Object.assign(el.style, {
					padding: "0",
					paddingTop: "5px",
					textAlign: "center"
				});
				el.textContent = "";
				el.appendChild(wrapper);
			}
		};
		groupByIndex(numericCells(this, ".pvtVal"), "row", numRows).forEach(barcharter);
		barcharter(numericCells(this, ".pvtTotal.colTotal"));
		return this;
	};
	// src/table_renderer.ts
	/**
	* The number of rows (or columns) that the header cell at keys[i][j] spans,
	* or -1 if it is covered by the cell before it
	*/
	function spanSize(keys, i, j) {
		if (i !== 0) {
			let noDraw = true;
			for (let x = 0; x <= j; x++) if (keys[i - 1][x] !== keys[i][x]) noDraw = false;
			if (noDraw) return -1;
		}
		let len = 0;
		while (i + len < keys.length) {
			let stop = false;
			for (let x = 0; x <= j; x++) if (keys[i][x] !== keys[i + len][x]) stop = true;
			if (stop) break;
			len++;
		}
		return len;
	}
	/** Default Renderer for hierarchical table layout */
	function pivotTableRenderer(pivotData, inputOpts) {
		var _opts$table, _opts$localeStrings$t, _opts$localeStrings;
		const opts = jquery.default.extend(true, {}, {
			table: {
				clickCallback: null,
				rowTotals: true,
				colTotals: true
			},
			localeStrings: { totals: "Totals" }
		}, inputOpts);
		const { clickCallback, rowTotals, colTotals } = (_opts$table = opts.table) !== null && _opts$table !== void 0 ? _opts$table : {};
		const totalsLabel = (_opts$localeStrings$t = (_opts$localeStrings = opts.localeStrings) === null || _opts$localeStrings === void 0 ? void 0 : _opts$localeStrings.totals) !== null && _opts$localeStrings$t !== void 0 ? _opts$localeStrings$t : "";
		const { colAttrs, rowAttrs } = pivotData;
		const rowKeys = pivotData.getRowKeys();
		const colKeys = pivotData.getColKeys();
		const getClickHandler = clickCallback ? (value, rowValues, colValues) => (e) => {
			const filters = {};
			colAttrs.forEach((attr, i) => {
				if (colValues[i] != null) filters[attr] = colValues[i];
			});
			rowAttrs.forEach((attr, i) => {
				if (rowValues[i] != null) filters[attr] = rowValues[i];
			});
			clickCallback(e, value, filters, pivotData);
		} : null;
		const createCell = (tag, className) => {
			const cell = document.createElement(tag);
			cell.className = className;
			return cell;
		};
		/** A cell showing the value of an aggregator */
		const valueCell = (className, rowKey, colKey) => {
			const aggregator = pivotData.getAggregator(rowKey, colKey);
			const val = aggregator.value();
			const td = createCell("td", className);
			td.textContent = aggregator.format(val);
			td.setAttribute("data-value", val);
			if (getClickHandler) td.onclick = getClickHandler(val, rowKey, colKey);
			return td;
		};
		const result = document.createElement("table");
		result.className = "pvtTable";
		const thead = document.createElement("thead");
		colAttrs.forEach((c, j) => {
			const tr = document.createElement("tr");
			if (j === 0 && rowAttrs.length !== 0) {
				const th = document.createElement("th");
				th.setAttribute("colspan", String(rowAttrs.length));
				th.setAttribute("rowspan", String(colAttrs.length));
				tr.appendChild(th);
			}
			const axisLabel = createCell("th", "pvtAxisLabel");
			axisLabel.textContent = c;
			tr.appendChild(axisLabel);
			colKeys.forEach((colKey, i) => {
				const x = spanSize(colKeys, i, j);
				if (x === -1) return;
				const th = createCell("th", j === colAttrs.length - 1 ? "pvtColLabel pvtColLeaf" : "pvtColLabel");
				th.textContent = colKey[j];
				th.setAttribute("colspan", String(x));
				if (j === colAttrs.length - 1 && rowAttrs.length !== 0) th.setAttribute("rowspan", "2");
				tr.appendChild(th);
			});
			if (j === 0 && rowTotals) {
				const th = createCell("th", "pvtTotalLabel pvtRowTotalLabel");
				th.innerHTML = totalsLabel;
				th.setAttribute("rowspan", String(colAttrs.length + (rowAttrs.length === 0 ? 0 : 1)));
				tr.appendChild(th);
			}
			thead.appendChild(tr);
		});
		if (rowAttrs.length !== 0) {
			const tr = document.createElement("tr");
			rowAttrs.forEach((r) => {
				const th = createCell("th", "pvtAxisLabel");
				th.textContent = r;
				tr.appendChild(th);
			});
			const th = document.createElement("th");
			if (colAttrs.length === 0) {
				th.className = "pvtTotalLabel pvtRowTotalLabel";
				th.innerHTML = totalsLabel;
			}
			tr.appendChild(th);
			thead.appendChild(tr);
		}
		result.appendChild(thead);
		const tbody = document.createElement("tbody");
		rowKeys.forEach((rowKey, i) => {
			const tr = document.createElement("tr");
			rowKey.forEach((txt, j) => {
				const x = spanSize(rowKeys, i, j);
				if (x === -1) return;
				const th = createCell("th", "pvtRowLabel");
				th.textContent = txt;
				th.setAttribute("rowspan", String(x));
				if (j === rowAttrs.length - 1 && colAttrs.length !== 0) th.setAttribute("colspan", "2");
				tr.appendChild(th);
			});
			colKeys.forEach((colKey, j) => {
				tr.appendChild(valueCell(`pvtVal row${i} col${j}`, rowKey, colKey));
			});
			if (rowTotals || colAttrs.length === 0) {
				const td = valueCell("pvtTotal rowTotal", rowKey, []);
				td.setAttribute("data-for", "row" + i);
				tr.appendChild(td);
			}
			tbody.appendChild(tr);
		});
		if (colTotals || rowAttrs.length === 0) {
			const tr = document.createElement("tr");
			const th = createCell("th", "pvtTotalLabel pvtColTotalLabel");
			th.innerHTML = totalsLabel;
			th.setAttribute("colspan", String(rowAttrs.length + (colAttrs.length === 0 ? 0 : 1)));
			tr.appendChild(th);
			colKeys.forEach((colKey, j) => {
				const td = valueCell("pvtTotal colTotal", [], colKey);
				td.setAttribute("data-for", "col" + j);
				tr.appendChild(td);
			});
			if (rowTotals || colAttrs.length === 0) tr.appendChild(valueCell("pvtGrandTotal", [], []));
			tbody.appendChild(tr);
		}
		result.appendChild(tbody);
		result.setAttribute("data-numrows", String(rowKeys.length));
		result.setAttribute("data-numcols", String(colKeys.length));
		return result;
	}
	// src/renderers.ts
	/** The built-in renderers, all of them draw the data as a table */
	var renderers = {
		Table: (data, opts) => pivotTableRenderer(data, opts),
		"Table Barchart": (data, opts) => (0, jquery.default)(pivotTableRenderer(data, opts)).barchart(),
		Heatmap: (data, opts) => (0, jquery.default)(pivotTableRenderer(data, opts)).heatmap("heatmap", opts),
		"Row Heatmap": (data, opts) => (0, jquery.default)(pivotTableRenderer(data, opts)).heatmap("rowheatmap", opts),
		"Col Heatmap": (data, opts) => (0, jquery.default)(pivotTableRenderer(data, opts)).heatmap("colheatmap", opts)
	};
	/** The built-in locale is English, others are added by the pivottablexp.xx.js files */
	var locales = { en: {
		aggregators,
		renderers,
		localeStrings: {
			renderError: "An error occurred rendering the PivotTable results.",
			computeError: "An error occurred computing the PivotTable results.",
			uiRenderError: "An error occurred rendering the PivotTable UI.",
			selectAll: "Select All",
			selectNone: "Select None",
			tooMany: "(too many to list)",
			filterResults: "Filter values",
			expression: "Expression",
			expressionPlaceholder: "e.g. >= 30 and < 50",
			apply: "Apply",
			cancel: "Cancel",
			tipSelectAll: "Tick all the values shown in the list",
			tipSelectNone: "Untick all the values shown in the list",
			tipApply: "Apply the filter and close",
			tipCancel: "Discard the changes and close",
			tipRows: "Rows",
			tipColumns: "Columns",
			tipOrderByName: "sorted by name, A to Z",
			tipOrderByTotalUp: "sorted by total, low to high",
			tipOrderByTotalDown: "sorted by total, high to low",
			tipOrderChange: "Click to change the order",
			tipToggleControls: "Show/hide the controls",
			tipRowTotals: "Show only the rows whose total passes the expression",
			tipColumnFilter: "Show only the rows whose value in this column passes the expression",
			tipExport: "Download the table as it is shown, with the current filters",
			totals: "Totals",
			vs: "vs",
			by: "by"
		}
	} };
	// \0@oxc-project+runtime@0.160.0/helpers/esm/typeof.js
	function _typeof(o) {
		"@babel/helpers - typeof";
		return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function(o) {
			return typeof o;
		} : function(o) {
			return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o;
		}, _typeof(o);
	}
	// \0@oxc-project+runtime@0.160.0/helpers/esm/toPrimitive.js
	function toPrimitive(t, e) {
		if ("object" != _typeof(t) || !t) return t;
		var r;
		if ("undefined" != typeof Symbol && void 0 !== (r = t[Symbol.toPrimitive])) {
			var i = r.call(t, e || "default");
			if ("object" != _typeof(i)) return i;
			throw new TypeError("@@toPrimitive must return a primitive value.");
		}
		return ("string" === e ? String : Number)(t);
	}
	// \0@oxc-project+runtime@0.160.0/helpers/esm/toPropertyKey.js
	function toPropertyKey(t) {
		var i = toPrimitive(t, "string");
		return "symbol" == _typeof(i) ? i : i + "";
	}
	// \0@oxc-project+runtime@0.160.0/helpers/esm/defineProperty.js
	function _defineProperty(e, r, t) {
		return (r = toPropertyKey(r)) in e ? Object.defineProperty(e, r, {
			value: t,
			enumerable: !0,
			configurable: !0,
			writable: !0
		}) : e[r] = t, e;
	}
	// src/pivotdata.ts
	var KEY_SEPARATOR = String.fromCharCode(0);
	var isJQuery = (x) => x instanceof jquery.default;
	/** The text a row or column key is stored under (the keys of rowTotals and colTotals) */
	var flatten = (key) => key.join(KEY_SEPARATOR);
	/**
	* Data Model class: accumulates the records into a tree of aggregators,
	* indexed by the (flattened) row and column keys
	*/
	var PivotData = class PivotData {
		constructor(input, opts = {}) {
			var _opts$aggregator, _opts$aggregatorName, _opts$cols, _opts$rows, _opts$vals, _opts$sorters, _opts$rowOrder, _opts$colOrder, _opts$derivedAttribut, _opts$filter;
			_defineProperty(this, "input", void 0);
			_defineProperty(this, "aggregator", void 0);
			_defineProperty(this, "aggregatorName", void 0);
			_defineProperty(this, "colAttrs", void 0);
			_defineProperty(this, "rowAttrs", void 0);
			_defineProperty(this, "valAttrs", void 0);
			_defineProperty(this, "sorters", void 0);
			_defineProperty(this, "rowOrder", void 0);
			_defineProperty(this, "colOrder", void 0);
			_defineProperty(this, "derivedAttributes", void 0);
			_defineProperty(this, "filter", void 0);
			_defineProperty(this, "tree", dictionary());
			_defineProperty(this, "rowKeys", []);
			_defineProperty(this, "colKeys", []);
			_defineProperty(this, "rowTotals", dictionary());
			_defineProperty(this, "colTotals", dictionary());
			_defineProperty(this, "allTotal", void 0);
			_defineProperty(this, "sorted", false);
			_defineProperty(this, "arrSort", (attrs) => {
				const sorters = attrs.map((a) => getSort(this.sorters, a));
				return (a, b) => {
					for (let i = 0; i < sorters.length; i++) {
						const comparison = sorters[i](a[i], b[i]);
						if (comparison !== 0) return comparison;
					}
					return 0;
				};
			});
			_defineProperty(this, "sortKeys", () => {
				if (this.sorted) return;
				this.sorted = true;
				const byTotal = (keys, totalOf, direction) => {
					const totals = /* @__PURE__ */ new Map();
					for (const key of keys) totals.set(key, totalOf(key));
					keys.sort((a, b) => direction * naturalSort(totals.get(a), totals.get(b)));
				};
				const rowTotal = (key) => this.getAggregator(key, []).value();
				const colTotal = (key) => this.getAggregator([], key).value();
				switch (this.rowOrder) {
					case "value_a_to_z":
						byTotal(this.rowKeys, rowTotal, 1);
						break;
					case "value_z_to_a":
						byTotal(this.rowKeys, rowTotal, -1);
						break;
					default: this.rowKeys.sort(this.arrSort(this.rowAttrs));
				}
				switch (this.colOrder) {
					case "value_a_to_z":
						byTotal(this.colKeys, colTotal, 1);
						break;
					case "value_z_to_a":
						byTotal(this.colKeys, colTotal, -1);
						break;
					default: this.colKeys.sort(this.arrSort(this.colAttrs));
				}
			});
			_defineProperty(this, "getColKeys", () => {
				this.sortKeys();
				return this.colKeys;
			});
			_defineProperty(this, "getRowKeys", () => {
				this.sortKeys();
				return this.rowKeys;
			});
			_defineProperty(
				this,
				/** The aggregator of a cell; empty keys select the totals */
				"getAggregator",
				(rowKey, colKey) => {
					var _agg;
					const flatRowKey = flatten(rowKey);
					const flatColKey = flatten(colKey);
					let agg;
					if (rowKey.length === 0 && colKey.length === 0) agg = this.allTotal;
					else if (rowKey.length === 0) agg = this.colTotals[flatColKey];
					else if (colKey.length === 0) agg = this.rowTotals[flatRowKey];
					else {
						var _this$tree$flatRowKey;
						agg = (_this$tree$flatRowKey = this.tree[flatRowKey]) === null || _this$tree$flatRowKey === void 0 ? void 0 : _this$tree$flatRowKey[flatColKey];
					}
					return (_agg = agg) !== null && _agg !== void 0 ? _agg : {
						push: () => void 0,
						value: () => null,
						format: () => ""
					};
				}
			);
			this.input = input;
			this.aggregator = (_opts$aggregator = opts.aggregator) !== null && _opts$aggregator !== void 0 ? _opts$aggregator : aggregatorTemplates.count()();
			this.aggregatorName = (_opts$aggregatorName = opts.aggregatorName) !== null && _opts$aggregatorName !== void 0 ? _opts$aggregatorName : "Count";
			this.colAttrs = (_opts$cols = opts.cols) !== null && _opts$cols !== void 0 ? _opts$cols : [];
			this.rowAttrs = (_opts$rows = opts.rows) !== null && _opts$rows !== void 0 ? _opts$rows : [];
			this.valAttrs = (_opts$vals = opts.vals) !== null && _opts$vals !== void 0 ? _opts$vals : [];
			this.sorters = (_opts$sorters = opts.sorters) !== null && _opts$sorters !== void 0 ? _opts$sorters : {};
			this.rowOrder = (_opts$rowOrder = opts.rowOrder) !== null && _opts$rowOrder !== void 0 ? _opts$rowOrder : "key_a_to_z";
			this.colOrder = (_opts$colOrder = opts.colOrder) !== null && _opts$colOrder !== void 0 ? _opts$colOrder : "key_a_to_z";
			this.derivedAttributes = (_opts$derivedAttribut = opts.derivedAttributes) !== null && _opts$derivedAttribut !== void 0 ? _opts$derivedAttribut : {};
			this.filter = (_opts$filter = opts.filter) !== null && _opts$filter !== void 0 ? _opts$filter : (() => true);
			this.allTotal = this.aggregator(this, [], []);
			PivotData.forEachRecord(this.input, this.derivedAttributes, (record) => {
				if (this.filter(record)) this.processRecord(record);
			});
		}
		/** Calls f with every record of the input: arrays, functions or jQuery selections of tables */
		static forEachRecord(input, derivedAttributes, f) {
			let addRecord = f;
			if (derivedAttributes && !jquery.default.isEmptyObject(derivedAttributes)) addRecord = (record) => {
				for (const k in derivedAttributes) {
					var _derivedAttributes$k;
					record[k] = (_derivedAttributes$k = derivedAttributes[k](record)) !== null && _derivedAttributes$k !== void 0 ? _derivedAttributes$k : record[k];
				}
				f(record);
			};
			if (typeof input === "function") input(addRecord);
			else if (Array.isArray(input)) {
				if (Array.isArray(input[0])) {
					const [header, ...rows] = input;
					for (const compactRecord of rows) {
						const record = {};
						header.forEach((attr, j) => {
							record[attr] = compactRecord[j];
						});
						addRecord(record);
					}
				} else for (const record of input) addRecord(record);
			} else if (isJQuery(input)) {
				const tblCols = [];
				(0, jquery.default)("thead > tr > th", input).each(function() {
					tblCols.push((0, jquery.default)(this).text());
				});
				(0, jquery.default)("tbody > tr", input).each(function() {
					const record = {};
					(0, jquery.default)("td", this).each(function(j) {
						record[tblCols[j]] = (0, jquery.default)(this).text();
					});
					addRecord(record);
				});
			} else throw new Error("unknown input format");
		}
		forEachMatchingRecord(criteria, callback) {
			PivotData.forEachRecord(this.input, this.derivedAttributes, (record) => {
				if (!this.filter(record)) return;
				for (const k in criteria) {
					var _record$k;
					if (criteria[k] !== ((_record$k = record[k]) !== null && _record$k !== void 0 ? _record$k : "null")) return;
				}
				callback(record);
			});
		}
		/** This code is called in a tight loop */
		processRecord(record) {
			const colKey = this.colAttrs.map((x) => {
				var _record$x;
				return (_record$x = record[x]) !== null && _record$x !== void 0 ? _record$x : "null";
			});
			const rowKey = this.rowAttrs.map((x) => {
				var _record$x2;
				return (_record$x2 = record[x]) !== null && _record$x2 !== void 0 ? _record$x2 : "null";
			});
			const flatRowKey = flatten(rowKey);
			const flatColKey = flatten(colKey);
			this.allTotal.push(record);
			if (rowKey.length !== 0) {
				if (!this.rowTotals[flatRowKey]) {
					this.rowKeys.push(rowKey);
					this.rowTotals[flatRowKey] = this.aggregator(this, rowKey, []);
				}
				this.rowTotals[flatRowKey].push(record);
			}
			if (colKey.length !== 0) {
				if (!this.colTotals[flatColKey]) {
					this.colKeys.push(colKey);
					this.colTotals[flatColKey] = this.aggregator(this, [], colKey);
				}
				this.colTotals[flatColKey].push(record);
			}
			if (colKey.length !== 0 && rowKey.length !== 0) {
				if (!this.tree[flatRowKey]) this.tree[flatRowKey] = dictionary();
				if (!this.tree[flatRowKey][flatColKey]) this.tree[flatRowKey][flatColKey] = this.aggregator(this, rowKey, colKey);
				this.tree[flatRowKey][flatColKey].push(record);
			}
		}
	};
	// src/state.ts
	var stateKeys = [
		"cols",
		"rows",
		"vals",
		"rowOrder",
		"colOrder",
		"exclusions",
		"inclusions",
		"expressions",
		"rowTotalsExpression",
		"columnExpressions",
		"aggregatorName",
		"rendererName"
	];
	/** A plain copy of the part of the options that the user can change through the UI */
	function extractState(opts) {
		const state = {};
		for (const key of stateKeys) if ((opts === null || opts === void 0 ? void 0 : opts[key]) != null) state[key] = opts[key];
		return JSON.parse(JSON.stringify(state));
	}
	function getStorage() {
		try {
			var _window$localStorage;
			return (_window$localStorage = window.localStorage) !== null && _window$localStorage !== void 0 ? _window$localStorage : null;
		} catch (_unused) {
			return null;
		}
	}
	function logError$1(e) {
		console.error(e instanceof Error ? e.stack : e);
	}
	function loadState(key) {
		if (!key) return null;
		try {
			var _getStorage;
			const json = (_getStorage = getStorage()) === null || _getStorage === void 0 ? void 0 : _getStorage.getItem(key);
			return json ? extractState(JSON.parse(json)) : null;
		} catch (e) {
			logError$1(e);
			return null;
		}
	}
	function saveState(key, opts) {
		if (!key) return;
		try {
			var _getStorage2;
			(_getStorage2 = getStorage()) === null || _getStorage2 === void 0 || _getStorage2.setItem(key, JSON.stringify(extractState(opts)));
		} catch (e) {
			logError$1(e);
		}
	}
	function clearSavedState(key) {
		if (!key) return;
		try {
			var _getStorage3;
			(_getStorage3 = getStorage()) === null || _getStorage3 === void 0 || _getStorage3.removeItem(key);
		} catch (e) {
			logError$1(e);
		}
	}
	// src/export.ts
	var XLSX_TYPE = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
	var CSV_TYPE = "text/csv;charset=utf-8";
	/** SheetJS, if the page loaded it. Looked up each time, so the order of the script tags does not matter. */
	function getXlsx() {
		var _lib$utils;
		const lib = typeof window === "undefined" ? void 0 : window.XLSX;
		return lib && typeof lib.write === "function" && typeof ((_lib$utils = lib.utils) === null || _lib$utils === void 0 ? void 0 : _lib$utils.aoa_to_sheet) === "function" ? lib : null;
	}
	/** A value as it goes into the file: empty for nothing, and for a number that is not a number */
	function cellValue(value) {
		if (value == null) return "";
		if (typeof value === "number" && !Number.isFinite(value)) return "";
		return value;
	}
	/**
	* The table as rows of cells, laid out as it is on the screen: a line for each column attribute (its
	* name, then the label of every column), a line of row attribute names, a line for each row of the
	* table (its labels, then its values and its total) and the totals line. Row labels are repeated on every
	* line, not left blank under the first, so each line stands alone. Values are the numbers the
	* aggregators give, not the text they are formatted as.
	*/
	function pivotGrid(pivotData, opts = {}) {
		const { rowAttrs, colAttrs } = pivotData;
		const { rowTotals = true, colTotals = true, totalsLabel = "Totals" } = opts;
		const rowKeys = pivotData.getRowKeys();
		const colKeys = pivotData.getColKeys();
		const showRowTotals = rowTotals || colAttrs.length === 0;
		const showColTotals = colTotals || rowAttrs.length === 0;
		const left = Math.max(rowAttrs.length, 1);
		const value = (rowKey, colKey) => cellValue(pivotData.getAggregator(rowKey, colKey).value());
		const grid = [];
		colAttrs.forEach((attr, j) => {
			var _colKey$j;
			const line = Array(left).fill("");
			line[left - 1] = attr;
			for (const colKey of colKeys) line.push((_colKey$j = colKey[j]) !== null && _colKey$j !== void 0 ? _colKey$j : "");
			if (showRowTotals) line.push(j === 0 ? totalsLabel : "");
			grid.push(line);
		});
		if (rowAttrs.length > 0) {
			const line = [...rowAttrs];
			for (let i = 0; i < colKeys.length; i++) line.push("");
			if (showRowTotals) line.push(colAttrs.length === 0 ? totalsLabel : "");
			grid.push(line);
		}
		for (const rowKey of rowKeys) {
			const line = [...rowKey];
			for (const colKey of colKeys) line.push(value(rowKey, colKey));
			if (showRowTotals) line.push(value(rowKey, []));
			grid.push(line);
		}
		if (showColTotals) {
			const line = Array(left).fill("");
			line[0] = totalsLabel;
			for (const colKey of colKeys) line.push(value([], colKey));
			if (showRowTotals) line.push(value([], []));
			grid.push(line);
		}
		return grid;
	}
	var formulaStart = /^[=+\-@\t\r]/;
	var plainNumber = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
	function csvField(value) {
		if (typeof value === "number") return String(value);
		let text = String(value);
		if (typeof value === "string" && formulaStart.test(text) && !plainNumber.test(text)) text = "'" + text;
		return /[",\r\n]/.test(text) ? "\"" + text.replace(/"/g, "\"\"") + "\"" : text;
	}
	/**
	* The grid as CSV text (RFC 4180: comma separated, CRLF line ends, fields with a comma, quote or line
	* break in quotes). A text that a spreadsheet would run as a formula gets an apostrophe in front of it.
	*/
	function toCsv(grid) {
		return grid.map((line) => line.map(csvField).join(",") + "\r\n").join("");
	}
	/** The grid as an .xlsx workbook with one sheet. Text stays text, numbers are numbers. */
	function toXlsx(grid, lib, sheetName = "Pivot") {
		const rows = grid.map((line) => line.map((v) => v === "" ? null : v));
		const book = lib.utils.book_new();
		lib.utils.book_append_sheet(book, lib.utils.aoa_to_sheet(rows), sheetName);
		return new Blob([lib.write(book, {
			bookType: "xlsx",
			type: "array"
		})], { type: XLSX_TYPE });
	}
	/** A file name with nothing in it that a file system or a browser would refuse */
	function safeFileName(name) {
		return Array.from(name !== null && name !== void 0 ? name : "", (c) => c.charCodeAt(0) < 32 ? "_" : c).join("").replace(/[\\/:*?"<>|]/g, "_").replace(/^[\s.]+|[\s.]+$/g, "") || "pivot";
	}
	function download(blob, fileName) {
		const url = URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = url;
		link.download = fileName;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1e3);
	}
	/**
	* Saves the grid as a download, named fileName with the extension of the format. Returns false (and
	* saves nothing) for an Excel file when SheetJS is not loaded.
	*/
	function exportGrid(grid, format, fileName) {
		const name = safeFileName(fileName);
		if (format === "xlsx") {
			const lib = getXlsx();
			if (!lib) return false;
			download(toXlsx(grid, lib), name + ".xlsx");
		} else download(new Blob(["﻿", toCsv(grid)], { type: CSV_TYPE }), name + ".csv");
		return true;
	}
	// src/expression.ts
	/** Thrown for an expression that cannot be read. The message says what is wrong and where. */
	var ExpressionError = class extends Error {
		constructor(message, position) {
			super(message);
			_defineProperty(
				this,
				/** The index in the text where the problem is */
				"position",
				void 0
			);
			this.name = "ExpressionError";
			this.position = position;
		}
	};
	var TWO_CHAR_OPERATORS = [
		"<=",
		">=",
		"!=",
		"<>",
		"==",
		"&&",
		"||"
	];
	var ONE_CHAR_OPERATORS = "=<>~!";
	var COMPARISONS = [
		"=",
		"==",
		"!=",
		"<>",
		"<",
		"<=",
		">",
		">=",
		"~"
	];
	function tokenize(source) {
		const tokens = [];
		let i = 0;
		while (i < source.length) {
			const ch = source[i];
			if (/\s/.test(ch)) i++;
			else if (ch === "(" || ch === ")" || ch === ",") {
				tokens.push({
					kind: ch,
					text: ch,
					position: i
				});
				i++;
			} else if (ch === "\"" || ch === "'") {
				let text = "";
				let j = i + 1;
				for (;;) {
					if (j >= source.length) throw new ExpressionError(`The quote is not closed at character ${i + 1}`, i);
					const c = source[j];
					if (c === "\\" && (source[j + 1] === ch || source[j + 1] === "\\")) {
						text += source[j + 1];
						j += 2;
					} else if (c === ch) break;
					else {
						text += c;
						j++;
					}
				}
				tokens.push({
					kind: "string",
					text,
					position: i
				});
				i = j + 1;
			} else if (TWO_CHAR_OPERATORS.includes(source.substr(i, 2))) {
				tokens.push({
					kind: "op",
					text: source.substr(i, 2),
					position: i
				});
				i += 2;
			} else if (ONE_CHAR_OPERATORS.includes(ch)) {
				tokens.push({
					kind: "op",
					text: ch,
					position: i
				});
				i++;
			} else {
				let j = i;
				while (j < source.length && !/[\s(),"']/.test(source[j])) j++;
				tokens.push({
					kind: "word",
					text: source.slice(i, j),
					position: i
				});
				i = j;
			}
		}
		tokens.push({
			kind: "end",
			text: "",
			position: source.length
		});
		return tokens;
	}
	var describe = (token) => token.kind === "end" ? "nothing" : `"${token.text}"`;
	var where = (token) => token.kind === "end" ? "at the end" : `at character ${token.position + 1}`;
	function fail(message, token) {
		throw new ExpressionError(`${message} ${where(token)}`, token.position);
	}
	function operand(token) {
		const text = token.text;
		return {
			text,
			lower: text.toLowerCase(),
			num: isNumeric(text) ? Number(text) : null
		};
	}
	var textOf = (value) => value == null ? "" : String(value);
	var Parser = class {
		constructor(tokens, sorter) {
			_defineProperty(this, "tokens", void 0);
			_defineProperty(this, "sorter", void 0);
			_defineProperty(this, "index", 0);
			this.tokens = tokens;
			this.sorter = sorter;
		}
		peek() {
			return this.tokens[this.index];
		}
		next() {
			const token = this.tokens[this.index];
			if (token.kind !== "end") this.index++;
			return token;
		}
		isWord(token, ...words) {
			return token.kind === "word" && words.includes(token.text.toLowerCase());
		}
		isOp(token, ...ops) {
			return token.kind === "op" && ops.includes(token.text);
		}
		parse() {
			const result = this.parseOr();
			const rest = this.peek();
			if (rest.kind !== "end") fail(`Unexpected ${describe(rest)}. Join tests with "and" or "or", and put a value that has spaces or brackets in quotes.`, rest);
			return result;
		}
		parseOr() {
			let left = this.parseAnd();
			while (this.isWord(this.peek(), "or") || this.isOp(this.peek(), "||")) {
				this.next();
				const a = left;
				const b = this.parseAnd();
				left = (v) => a(v) || b(v);
			}
			return left;
		}
		parseAnd() {
			let left = this.parseNot();
			while (this.isWord(this.peek(), "and") || this.isOp(this.peek(), "&&")) {
				this.next();
				const a = left;
				const b = this.parseNot();
				left = (v) => a(v) && b(v);
			}
			return left;
		}
		parseNot() {
			const token = this.peek();
			if (this.isWord(token, "not") || this.isOp(token, "!")) {
				this.next();
				const inner = this.parseNot();
				return (v) => !inner(v);
			}
			if (token.kind === "(") {
				this.next();
				const inner = this.parseOr();
				const close = this.peek();
				if (close.kind !== ")") fail(`Expected ")" but found ${describe(close)}`, close);
				this.next();
				return inner;
			}
			return this.parseTest();
		}
		parseOperand(after) {
			const token = this.next();
			if (token.kind !== "word" && token.kind !== "string") fail(`Expected a value after ${after} but found ${describe(token)}`, token);
			return operand(token);
		}
		parseTest() {
			const token = this.next();
			if (token.kind === "op") {
				if (!COMPARISONS.includes(token.text)) fail(`Expected a test such as >= 30 but found ${describe(token)}`, token);
				const value = this.parseOperand(`"${token.text}"`);
				switch (token.text) {
					case "=":
					case "==": return this.equals(value);
					case "!=":
					case "<>": {
						const same = this.equals(value);
						return (v) => !same(v);
					}
					case "<": return this.ordered(value, (c) => c < 0);
					case "<=": return this.ordered(value, (c) => c <= 0);
					case ">": return this.ordered(value, (c) => c > 0);
					case ">=": return this.ordered(value, (c) => c >= 0);
					default: return this.matches(value, token);
				}
			}
			if (token.kind === "word") switch (token.text.toLowerCase()) {
				case "matches": return this.matches(this.parseOperand(`"${token.text}"`), token);
				case "contains": {
					const { lower } = this.parseOperand(`"${token.text}"`);
					return (v) => textOf(v).toLowerCase().includes(lower);
				}
				case "startswith": return this.startsOrEnds(token, "startsWith");
				case "endswith": return this.startsOrEnds(token, "endsWith");
				case "starts":
				case "ends": {
					const withWord = this.next();
					if (!this.isWord(withWord, "with")) fail(`Expected "with" after "${token.text}"`, withWord);
					return this.startsOrEnds(token, token.text.toLowerCase() === "starts" ? "startsWith" : "endsWith");
				}
				case "in": return this.parseIn(token);
				case "between": {
					const low = this.parseOperand(`"${token.text}"`);
					const and = this.next();
					if (!this.isWord(and, "and") && !this.isOp(and, "&&")) fail(`Expected "and" in "between" but found ${describe(and)}`, and);
					const high = this.parseOperand(`"and"`);
					const atLeast = this.ordered(low, (c) => c >= 0);
					const atMost = this.ordered(high, (c) => c <= 0);
					return (v) => atLeast(v) && atMost(v);
				}
				case "is": {
					let negate = false;
					let word = this.next();
					if (this.isWord(word, "not")) {
						negate = true;
						word = this.next();
					}
					if (!this.isWord(word, "empty")) fail(`Expected "empty" after "is" but found ${describe(word)}`, word);
					return negate ? (v) => textOf(v).trim() !== "" : (v) => textOf(v).trim() === "";
				}
			}
			if (token.kind === "end") fail(`Expected a test such as >= 30 or contains abc`, token);
			fail(`Expected an operator such as =, >=, contains or in before ${describe(token)}, for example = ${token.text}`, token);
		}
		parseIn(inToken) {
			const open = this.next();
			if (open.kind !== "(") fail(`Expected "(" after "${inToken.text}" but found ${describe(open)}`, open);
			const tests = [];
			for (;;) {
				tests.push(this.equals(this.parseOperand(tests.length ? `","` : `"("`)));
				const separator = this.next();
				if (separator.kind === ")") break;
				if (separator.kind !== ",") fail(`Expected "," or ")" but found ${describe(separator)}`, separator);
			}
			return (v) => tests.some((test) => test(v));
		}
		startsOrEnds(token, method) {
			const { lower } = this.parseOperand(`"${token.text}"`);
			return (v) => textOf(v).toLowerCase()[method](lower);
		}
		/** Numbers are equal as numbers, anything else is equal ignoring case */
		equals({ lower, num }) {
			return (v) => {
				const text = textOf(v);
				if (num != null && isNumeric(text)) return Number(text) === num;
				return text.toLowerCase() === lower;
			};
		}
		/**
		* Compares with the operand. With the default sorter, numbers are compared as numbers and text as
		* text, and a number is never ordered against text (so "> 10" does not let "abc" through). A sorter
		* set for the attribute (months, say) is used as it is. An empty value is never ordered.
		*/
		ordered(value, accept) {
			const custom = this.sorter !== naturalSort;
			return (v) => {
				const text = textOf(v);
				if (text.trim() === "") return false;
				if (custom) return accept(this.sorter(text, value.text));
				const numeric = isNumeric(text);
				if (numeric !== (value.num != null)) return false;
				return accept(numeric ? Number(text) - value.num : naturalSort(text.toLowerCase(), value.lower));
			};
		}
		matches(value, token) {
			let pattern;
			try {
				pattern = new RegExp(value.text, "i");
			} catch (e) {
				fail(`"${value.text}" is not a valid pattern (${e instanceof Error ? e.message : e})`, token);
			}
			return (v) => pattern.test(textOf(v));
		}
	};
	/**
	* Reads a filter expression and returns the function that tests a value against it, or null when the
	* text is empty (nothing to filter). Throws an ExpressionError when the text cannot be read.
	*
	* @param text Expression to parse
	* @param sorter orders values for <, <=, > and >= when they are not numbers (default: naturalSort)
	*/
	function parseExpression(text, sorter = naturalSort) {
		if (text.trim() === "") return null;
		return new Parser(tokenize(text), sorter).parse();
	}
	// src/ui.ts
	var ordering = {
		key_a_to_z: {
			rowSymbol: "&varr;",
			colSymbol: "&harr;",
			next: "value_a_to_z"
		},
		value_a_to_z: {
			rowSymbol: "&darr;",
			colSymbol: "&rarr;",
			next: "value_z_to_a"
		},
		value_z_to_a: {
			rowSymbol: "&uarr;",
			colSymbol: "&larr;",
			next: "key_a_to_z"
		}
	};
	function logError(e) {
		console.error(e instanceof Error ? e.stack : e);
	}
	/**
	* Builds the predicate behind the search box of a filter box. The search text is either
	* a substring, a comparison (>, >=, <, <=) using the sorter of the attribute, or a regex (~)
	*/
	function buildSearchPredicate(search, sorter) {
		const compare = (prefix, accepted) => (v) => {
			const realFilter = search.substring(prefix.length).trim();
			if (realFilter.length === 0) return true;
			return accepted.includes(Math.sign(sorter(v.toLowerCase(), realFilter)));
		};
		if (search.indexOf(">=") === 0) return compare(">=", [1, 0]);
		if (search.indexOf("<=") === 0) return compare("<=", [-1, 0]);
		if (search.indexOf(">") === 0) return compare(">", [1]);
		if (search.indexOf("<") === 0) return compare("<", [-1]);
		if (search.indexOf("~") === 0) return (v) => {
			if (search.substring(1).trim().length === 0) return true;
			return v.toLowerCase().match(search.substring(1)) != null;
		};
		return (v) => v.toLowerCase().indexOf(search) !== -1;
	}
	/**
	* Reads the "expressions" option. What cannot be used (not text, an attribute the data does not have,
	* an expression that does not parse) is reported to the console and left out, so a bad stored
	* state never stops the table from showing.
	*/
	function readExpressions(opts, attrValues) {
		const applied = /* @__PURE__ */ new Map();
		const given = opts.expressions;
		if (given == null || typeof given !== "object") return applied;
		for (const [attr, text] of Object.entries(given)) {
			if (typeof text !== "string" || text.trim() === "") continue;
			if (!Object.prototype.hasOwnProperty.call(attrValues, attr)) continue;
			try {
				const test = parseExpression(text, getSort(opts.sorters, attr));
				if (test) applied.set(attr, {
					text: text.trim(),
					test
				});
			} catch (e) {
				console.error(`Ignoring the filter expression of "${attr}": ${e.message}`);
			}
		}
		return applied;
	}
	/**
	* Reads the "rowTotalsExpression" option. Text that is not an expression is reported to the console
	* and left out, so a bad stored state never stops the table from showing.
	*/
	function readRowTotals(opts) {
		const text = typeof opts.rowTotalsExpression === "string" ? opts.rowTotalsExpression.trim() : "";
		if (text === "") return null;
		try {
			const test = parseExpression(text);
			return test ? {
				text,
				test
			} : null;
		} catch (e) {
			console.error(`Ignoring the filter expression of the Totals column: ${e.message}`);
			return null;
		}
	}
	/** What a column is called in "columnExpressions": the labels of its headers, joined */
	var COLUMN_LABEL_SEPARATOR = " / ";
	var columnLabel = (key) => key.join(COLUMN_LABEL_SEPARATOR);
	/**
	* Reads the "columnExpressions" option. Text that is not an expression is reported to the console and
	* left out. A label that is not a column of the data is kept, as it may be one later (the person can
	* move the attributes), and is ignored until then.
	*/
	function readColumnExpressions(opts) {
		const applied = /* @__PURE__ */ new Map();
		const given = opts.columnExpressions;
		if (given == null || typeof given !== "object") return applied;
		for (const [label, text] of Object.entries(given)) {
			if (typeof text !== "string" || text.trim() === "") continue;
			try {
				const test = parseExpression(text);
				if (test) applied.set(label, {
					text: text.trim(),
					test
				});
			} catch (e) {
				console.error(`Ignoring the filter expression of the column "${label}": ${e.message}`);
			}
		}
		return applied;
	}
	var openBoxes = [];
	var listeningForDismissal = false;
	var isEscape = (e) => e.key === "Escape" || e.key === "Esc" || e.keyCode === 27;
	var isEnter = (e) => e.key === "Enter" || e.keyCode === 13;
	var isActivation = (e) => isEnter(e) || e.key === " " || e.key === "Spacebar" || e.keyCode === 32;
	/**
	* Two listeners for the whole page, so that they work wherever the focus or the pointer is. Escape
	* closes the newest box first. A press outside every open box (and the arrows that opened them)
	* closes them all, undoing what was not applied, as Escape does.
	*/
	function listenForDismissal() {
		if (listeningForDismissal || typeof document === "undefined") return;
		listeningForDismissal = true;
		const forgetReplaced = () => {
			for (let i = openBoxes.length - 1; i >= 0; i--) if (!openBoxes[i].isAttached()) openBoxes.splice(i, 1);
		};
		document.addEventListener("keydown", (e) => {
			forgetReplaced();
			if (!openBoxes.length || e.defaultPrevented || !isEscape(e)) return;
			e.preventDefault();
			openBoxes[openBoxes.length - 1].cancel();
		});
		document.addEventListener("pointerdown", (e) => {
			if (e.button > 0) return;
			forgetReplaced();
			const target = e.target instanceof Node ? e.target : null;
			for (const box of [...openBoxes]) if (!target || !box.owns(target)) box.dismiss();
		}, true);
	}
	/**
	* Where to put an absolutely positioned box so that it sits just below and right of the trigger.
	* `trigger.position()` is not used: browsers count a static table cell as the offset parent of the
	* trigger, so it measures from the cell, while the box is placed from its own positioned ancestor
	* (usually the page). Both ends are measured on the page instead.
	*/
	function boxPosition(box, trigger, gap = 10) {
		var _trigger$offset;
		const at = (_trigger$offset = trigger.offset()) !== null && _trigger$offset !== void 0 ? _trigger$offset : {
			left: 0,
			top: 0
		};
		const parent = box.offsetParent();
		let originLeft = 0;
		let originTop = 0;
		if (!parent.is("html")) {
			var _parent$offset, _parent$scrollLeft, _parent$scrollTop;
			const parentAt = (_parent$offset = parent.offset()) !== null && _parent$offset !== void 0 ? _parent$offset : {
				left: 0,
				top: 0
			};
			originLeft = parentAt.left + (parseFloat(parent.css("border-left-width")) || 0);
			originTop = parentAt.top + (parseFloat(parent.css("border-top-width")) || 0);
			originLeft -= (_parent$scrollLeft = parent.scrollLeft()) !== null && _parent$scrollLeft !== void 0 ? _parent$scrollLeft : 0;
			originTop -= (_parent$scrollTop = parent.scrollTop()) !== null && _parent$scrollTop !== void 0 ? _parent$scrollTop : 0;
		}
		return {
			left: at.left - originLeft + gap,
			top: at.top - originTop + gap
		};
	}
	/** Moves a box that sticks out past the right edge of the window back in, so it can be read */
	function keepInWindow(box, gap = 10) {
		var _box$offset$left, _box$offset, _box$outerWidth, _$$width;
		const overflow = ((_box$offset$left = (_box$offset = box.offset()) === null || _box$offset === void 0 ? void 0 : _box$offset.left) !== null && _box$offset$left !== void 0 ? _box$offset$left : 0) + ((_box$outerWidth = box.outerWidth()) !== null && _box$outerWidth !== void 0 ? _box$outerWidth : 0) + gap - ((_$$width = (0, jquery.default)(window).width()) !== null && _$$width !== void 0 ? _$$width : 0);
		if (overflow > 0) box.css("left", Math.max(0, (parseFloat(box.css("left")) || 0) - overflow));
	}
	/**
	* One filter box with a single Expression text box, shared by the arrows in a table's headers.
	* It is a filter box like the one of an attribute (same classes, same keys): Enter or Apply applies, Esc,
	* Cancel or a click elsewhere take back what was typed, and the focus goes back to the button. It is
	* built the first time it is needed, and moved to whichever button opens it. `host` is where it is
	* added (and added again if the table has been drawn since, which empties it).
	*/
	function createExpressionPopup(host, strings) {
		let popup;
		let input = (0, jquery.default)();
		let error = (0, jquery.default)();
		let current = null;
		const entry = {
			cancel: () => close(),
			dismiss: () => close(false),
			owns: (node) => {
				var _popup$0$contains, _current$trigger$0$co;
				return ((_popup$0$contains = popup === null || popup === void 0 ? void 0 : popup[0].contains(node)) !== null && _popup$0$contains !== void 0 ? _popup$0$contains : false) || ((_current$trigger$0$co = current === null || current === void 0 ? void 0 : current.trigger[0].contains(node)) !== null && _current$trigger$0$co !== void 0 ? _current$trigger$0$co : false);
			},
			isAttached: () => popup != null && jquery.default.contains(document.documentElement, popup[0])
		};
		const close = (restoreFocus = true) => {
			const target = current;
			current = null;
			const at = openBoxes.indexOf(entry);
			if (at !== -1) openBoxes.splice(at, 1);
			if (!popup || !target) return;
			const hadFocus = restoreFocus && popup[0].contains(document.activeElement);
			input.val(target.applied).removeAttr("aria-invalid");
			error.text("");
			popup.hide();
			target.trigger.attr("aria-expanded", "false");
			if (hadFocus) target.trigger[0].focus();
		};
		const apply = () => {
			if (!popup || !current) return;
			const target = current;
			const typed = String(input.val()).trim();
			let test;
			try {
				test = parseExpression(typed);
			} catch (e) {
				error.text(e.message);
				input.attr("aria-invalid", "true")[0].focus();
				return;
			}
			const hadFocus = popup[0].contains(document.activeElement);
			close();
			if (typed !== target.applied) target.apply(typed, test, hadFocus);
		};
		const build = () => {
			input = (0, jquery.default)("<input>", { type: "text" }).addClass("pvtExpression").attr({
				placeholder: strings.expressionPlaceholder,
				autocomplete: "off",
				spellcheck: "false"
			}).on("input", () => {
				error.text("");
				input.removeAttr("aria-invalid");
			});
			error = (0, jquery.default)("<div>").addClass("pvtExpressionError").attr("role", "alert");
			return (0, jquery.default)("<div>").addClass("pvtFilterBox pvtColumnFilterBox").attr({
				role: "dialog",
				tabindex: "-1"
			}).hide().append((0, jquery.default)("<h4>").append((0, jquery.default)("<span>").addClass("pvtColumnFilterTitle")), (0, jquery.default)("<div>").addClass("pvtExpressionBox").append((0, jquery.default)("<label>").append((0, jquery.default)("<span>").addClass("pvtExpressionLabel").text(strings.expression), input), error), (0, jquery.default)("<p>").append((0, jquery.default)("<button>", { type: "button" }).text(strings.apply).attr("title", strings.tipApply).on("click", apply), (0, jquery.default)("<button>", { type: "button" }).text(strings.cancel).attr("title", strings.tipCancel).on("click", () => close()))).on("keydown", (e) => {
				if (!isEnter(e) || (0, jquery.default)(e.target).is("button")) return;
				e.preventDefault();
				apply();
			});
		};
		return { 
		/** Opens the box for the button, or closes it if it is open for that button already */
toggle(target, fromKeyboard) {
			var _popup;
			const shown = popup != null && popup.css("display") !== "none" && jquery.default.contains(host[0], popup[0]);
			if ((current === null || current === void 0 ? void 0 : current.trigger[0]) === target.trigger[0] && shown) {
				close();
				return;
			}
			close(false);
			(_popup = popup) !== null && _popup !== void 0 || (popup = build());
			if (!jquery.default.contains(host[0], popup[0])) popup.appendTo(host);
			current = target;
			popup.attr("aria-label", target.title).find(".pvtColumnFilterTitle").text(target.title);
			input.val(target.applied).attr({
				title: target.tip,
				"aria-label": `${strings.expression}: ${target.title}`
			});
			error.text("");
			input.removeAttr("aria-invalid");
			popup.show().css(boxPosition(popup, target.trigger));
			keepInWindow(popup);
			target.trigger.attr("aria-expanded", "true");
			if (openBoxes.indexOf(entry) === -1) openBoxes.push(entry);
			listenForDismissal();
			(fromKeyboard ? input : popup)[0].focus();
		} };
	}
	/** Creates the draggable item of an attribute, and its (hidden) filter box */
	function createAttribute(attr, index, ctx) {
		var _expressions$get$text, _expressions$get;
		const { opts, attrValues, expressions, refresh } = ctx;
		const values = Object.keys(attrValues[attr]);
		let hasExcludedItem = expressions.has(attr);
		const valueList = (0, jquery.default)("<div>").addClass("pvtFilterBox").hide();
		valueList.append((0, jquery.default)("<h4>").append((0, jquery.default)("<span>").text(attr), (0, jquery.default)("<span>").addClass("count").text(`(${values.length})`)));
		if (values.length > opts.menuLimit) valueList.append((0, jquery.default)("<p>").html(opts.localeStrings.tooMany));
		else {
			if (values.length > 5) {
				const controls = (0, jquery.default)("<p>").appendTo(valueList);
				const sorter = getSort(opts.sorters, attr);
				(0, jquery.default)("<input>", { type: "text" }).appendTo(controls).attr({
					placeholder: opts.localeStrings.filterResults,
					class: "pvtSearch"
				}).on("keyup", function() {
					const accept = buildSearchPredicate(String((0, jquery.default)(this).val()).toLowerCase().trim(), sorter);
					valueList.find(".pvtCheckContainer p label span.value").each(function() {
						const item = (0, jquery.default)(this).parent().parent();
						if (accept((0, jquery.default)(this).text())) item.show();
						else item.hide();
					});
				});
				controls.append((0, jquery.default)("<br>"));
				(0, jquery.default)("<button>", { type: "button" }).appendTo(controls).addClass("pvtSelectionButton").attr("title", opts.localeStrings.tipSelectAll).html(opts.localeStrings.selectAll).on("click", () => {
					valueList.find("input.pvtFilter:visible:not(:checked)").prop("checked", true).toggleClass("changed");
					return false;
				});
				(0, jquery.default)("<button>", { type: "button" }).appendTo(controls).addClass("pvtSelectionButton").attr("title", opts.localeStrings.tipSelectNone).html(opts.localeStrings.selectNone).on("click", () => {
					valueList.find("input.pvtFilter:visible:checked").prop("checked", false).toggleClass("changed");
					return false;
				});
			}
			const checkContainer = (0, jquery.default)("<div>").addClass("pvtCheckContainer").appendTo(valueList);
			const included = opts.inclusions[attr] ? new Set(opts.inclusions[attr]) : null;
			const excluded = opts.exclusions[attr] ? new Set(opts.exclusions[attr]) : null;
			for (const value of values.sort(getSort(opts.sorters, attr))) {
				const valueCount = attrValues[attr][value];
				const filterItem = (0, jquery.default)("<label>");
				let filterItemExcluded = false;
				if (included) filterItemExcluded = !included.has(value);
				else if (excluded) filterItemExcluded = excluded.has(value);
				hasExcludedItem || (hasExcludedItem = filterItemExcluded);
				(0, jquery.default)("<input>").attr("type", "checkbox").addClass("pvtFilter").prop("checked", !filterItemExcluded).data("filter", [attr, value]).appendTo(filterItem).on("change", function() {
					(0, jquery.default)(this).toggleClass("changed");
				});
				filterItem.append((0, jquery.default)("<span>").addClass("value").text(value));
				filterItem.append((0, jquery.default)("<span>").addClass("count").text("(" + valueCount + ")"));
				checkContainer.append((0, jquery.default)("<p>").append(filterItem));
			}
		}
		const expressionInput = (0, jquery.default)("<input>", { type: "text" }).addClass("pvtExpression").attr({
			placeholder: opts.localeStrings.expressionPlaceholder,
			autocomplete: "off",
			spellcheck: "false"
		}).val((_expressions$get$text = (_expressions$get = expressions.get(attr)) === null || _expressions$get === void 0 ? void 0 : _expressions$get.text) !== null && _expressions$get$text !== void 0 ? _expressions$get$text : "");
		const expressionError = (0, jquery.default)("<div>").addClass("pvtExpressionError").attr("role", "alert");
		(0, jquery.default)("<div>").addClass("pvtExpressionBox").append((0, jquery.default)("<label>").append((0, jquery.default)("<span>").addClass("pvtExpressionLabel").text(opts.localeStrings.expression), expressionInput), expressionError).appendTo(valueList);
		expressionInput.attr("aria-label", `${opts.localeStrings.expression}: ${attr}`);
		const syncSelection = () => {
			const off = String(expressionInput.val()).trim() !== "";
			valueList.find("input.pvtFilter, input.pvtSearch, .pvtSelectionButton").prop("disabled", off);
			valueList.toggleClass("pvtSelectionOff", off);
		};
		expressionInput.on("input", () => {
			expressionError.text("");
			expressionInput.removeAttr("aria-invalid");
			syncSelection();
		});
		syncSelection();
		const attrElem = (0, jquery.default)("<li>").addClass(`axis_${index}`);
		const trigger = (0, jquery.default)("<span>").addClass("pvtTriangle").attr({
			role: "button",
			tabindex: "0",
			"aria-haspopup": "dialog",
			"aria-expanded": "false",
			"aria-label": `${opts.localeStrings.filterResults}: ${attr}`,
			title: `${opts.localeStrings.filterResults}: ${attr}`
		}).html(" &#x25BE;");
		valueList.attr({
			role: "dialog",
			"aria-label": attr,
			tabindex: "-1"
		});
		const entry = {
			cancel: () => cancelBox(),
			dismiss: () => cancelBox(false),
			owns: (target) => valueList[0].contains(target) || trigger[0].contains(target),
			isAttached: () => jquery.default.contains(document.documentElement, valueList[0])
		};
		const closeBox = (restoreFocus = true) => {
			var _expressions$get$text2, _expressions$get2;
			const hadFocus = restoreFocus && valueList[0].contains(document.activeElement);
			if (expressions.has(attr) || valueList.find("[type='checkbox']").length > valueList.find("[type='checkbox']:checked").length) attrElem.addClass("pvtFilteredAttribute");
			else attrElem.removeClass("pvtFilteredAttribute");
			valueList.find(".pvtSearch").val("");
			valueList.find(".pvtCheckContainer p").show();
			expressionInput.val((_expressions$get$text2 = (_expressions$get2 = expressions.get(attr)) === null || _expressions$get2 === void 0 ? void 0 : _expressions$get2.text) !== null && _expressions$get$text2 !== void 0 ? _expressions$get$text2 : "");
			syncSelection();
			expressionError.text("");
			expressionInput.removeAttr("aria-invalid");
			valueList.hide();
			trigger.attr("aria-expanded", "false");
			const at = openBoxes.indexOf(entry);
			if (at !== -1) openBoxes.splice(at, 1);
			if (hadFocus) trigger[0].focus();
		};
		const applyBox = () => {
			var _expressions$get$text3, _expressions$get3;
			const typed = String(expressionInput.val()).trim();
			let test;
			try {
				test = parseExpression(typed, getSort(opts.sorters, attr));
			} catch (e) {
				expressionError.text(e.message);
				expressionInput.attr("aria-invalid", "true")[0].focus();
				return;
			}
			const expressionChanged = typed !== ((_expressions$get$text3 = (_expressions$get3 = expressions.get(attr)) === null || _expressions$get3 === void 0 ? void 0 : _expressions$get3.text) !== null && _expressions$get$text3 !== void 0 ? _expressions$get$text3 : "");
			if (test) expressions.set(attr, {
				text: typed,
				test
			});
			else expressions.delete(attr);
			if (valueList.find(".changed").removeClass("changed").length > 0 || expressionChanged) refresh();
			closeBox();
		};
		const cancelBox = (restoreFocus = true) => {
			valueList.find(".changed:checked").removeClass("changed").prop("checked", false);
			valueList.find(".changed:not(:checked)").removeClass("changed").prop("checked", true);
			closeBox(restoreFocus);
		};
		const finalButtons = (0, jquery.default)("<p>").appendTo(valueList);
		(0, jquery.default)("<button>", { type: "button" }).text(opts.localeStrings.apply).attr("title", opts.localeStrings.tipApply).appendTo(finalButtons).on("click", applyBox);
		(0, jquery.default)("<button>", { type: "button" }).text(opts.localeStrings.cancel).attr("title", opts.localeStrings.tipCancel).appendTo(finalButtons).on("click", () => cancelBox());
		valueList.on("keydown", (e) => {
			if (!isEnter(e) || (0, jquery.default)(e.target).is("button, textarea, select")) return;
			e.preventDefault();
			applyBox();
		});
		const openBox = (fromKeyboard) => {
			var _first$;
			valueList.show().css(boxPosition(valueList, trigger));
			trigger.attr("aria-expanded", "true");
			if (openBoxes.indexOf(entry) === -1) openBoxes.push(entry);
			listenForDismissal();
			(_first$ = (fromKeyboard ? valueList.find("input.pvtSearch, input.pvtFilter, input.pvtExpression, button").filter(":enabled").first() : valueList)[0]) === null || _first$ === void 0 || _first$.focus();
		};
		trigger.on("click", () => openBox(false)).on("keydown", (e) => {
			if (!isActivation(e)) return;
			e.preventDefault();
			openBox(true);
		});
		attrElem.append((0, jquery.default)("<span>").addClass("pvtAttr").text(attr).data("attrName", attr).append(trigger));
		if (hasExcludedItem) attrElem.addClass("pvtFilteredAttribute");
		return {
			attrElem,
			valueList
		};
	}
	/**
	* Pivot Table UI: calls Pivot Table core with options set by user
	*/
	function pivotUI(el, input, inputOpts, overwrite = false, locale = "en") {
		if (locales[locale] == null) locale = "en";
		const defaults = {
			derivedAttributes: {},
			aggregators: locales[locale].aggregators,
			renderers: locales[locale].renderers,
			hiddenAttributes: [],
			hiddenFromAggregators: [],
			hiddenFromDragDrop: [],
			menuLimit: 500,
			cols: [],
			rows: [],
			vals: [],
			rowOrder: "key_a_to_z",
			colOrder: "key_a_to_z",
			dataClass: PivotData,
			exclusions: {},
			inclusions: {},
			unusedAttrsVertical: 85,
			autoSortUnusedAttrs: false,
			sortAttributes: false,
			storageKey: null,
			exportFormats: [],
			exportFileName: "pivot",
			onRefresh: null,
			showUI: true,
			filter: () => true,
			sorters: {},
			expressions: {},
			rowTotalsExpression: "",
			columnExpressions: {}
		};
		const localeStrings = jquery.default.extend(true, {}, locales.en.localeStrings, locales[locale].localeStrings);
		const localeDefaults = {
			rendererOptions: { localeStrings },
			localeStrings
		};
		const existingOpts = el.data("pivotUIOptions");
		let opts;
		if (existingOpts == null || overwrite) {
			const savedState = loadState(inputOpts === null || inputOpts === void 0 ? void 0 : inputOpts.storageKey);
			opts = jquery.default.extend(true, {}, localeDefaults, jquery.default.extend({}, defaults, inputOpts, savedState));
		} else opts = existingOpts;
		try {
			const attrValues = dictionary();
			const materializedInput = [];
			let recordsProcessed = 0;
			PivotData.forEachRecord(input, opts.derivedAttributes, (record) => {
				if (!opts.filter(record)) return;
				materializedInput.push(record);
				for (const attr of Object.keys(record)) if (attrValues[attr] == null) {
					attrValues[attr] = dictionary();
					if (recordsProcessed > 0) attrValues[attr]["null"] = recordsProcessed;
				}
				for (const attr in attrValues) {
					var _record$attr, _attrValues$attr, _attrValues$attr$valu;
					const value = (_record$attr = record[attr]) !== null && _record$attr !== void 0 ? _record$attr : "null";
					(_attrValues$attr$valu = (_attrValues$attr = attrValues[attr])[value]) !== null && _attrValues$attr$valu !== void 0 || (_attrValues$attr[value] = 0);
					attrValues[attr][value]++;
				}
				recordsProcessed++;
			});
			const expressions = readExpressions(opts, attrValues);
			let rowTotals = readRowTotals(opts);
			const columnFilters = readColumnExpressions(opts);
			let shownData = null;
			let shownColKeys = [];
			let refocusColumn = null;
			let refocusTotals = false;
			const uiTable = (0, jquery.default)("<table>", { class: "pvtUi" }).attr("cellpadding", 5);
			const rendererControl = (0, jquery.default)("<td>").addClass("pvtRendererControl pvtUiCell");
			const renderer = (0, jquery.default)("<select>").addClass("pvtRenderer").appendTo(rendererControl).on("change", () => refresh());
			for (const x of Object.keys(opts.renderers)) (0, jquery.default)("<option>").val(x).html(x).appendTo(renderer);
			const unused = (0, jquery.default)("<td>").addClass("pvtAxisContainer pvtUnused pvtUiCell");
			const shownAttributes = Object.keys(attrValues).filter((a) => !opts.hiddenAttributes.includes(a));
			if (opts.sortAttributes) shownAttributes.sort(naturalSort);
			const shownInAggregators = shownAttributes.filter((c) => !opts.hiddenFromAggregators.includes(c));
			const shownInDragDrop = shownAttributes.filter((c) => !opts.hiddenFromDragDrop.includes(c));
			let unusedAttrsVerticalAutoOverride = false;
			const unusedAttrsVerticalAutoCutoff = opts.unusedAttrsVertical === "auto" ? 120 : parseInt(String(opts.unusedAttrsVertical));
			if (!isNaN(unusedAttrsVerticalAutoCutoff)) {
				let attrLength = 0;
				for (const a of shownInDragDrop) attrLength += a.length;
				unusedAttrsVerticalAutoOverride = attrLength > unusedAttrsVerticalAutoCutoff;
			}
			const unusedVertical = opts.unusedAttrsVertical === true || unusedAttrsVerticalAutoOverride;
			unused.addClass(unusedVertical ? "pvtVertList" : "pvtHorizList");
			shownInDragDrop.forEach((attr, i) => {
				const { attrElem, valueList } = createAttribute(attr, i, {
					opts,
					attrValues,
					expressions,
					refresh: () => refresh()
				});
				unused.append(attrElem).append(valueList);
			});
			const tr1 = (0, jquery.default)("<tr>").appendTo(uiTable);
			const aggregator = (0, jquery.default)("<select>").addClass("pvtAggregator").on("change", () => refresh());
			for (const x of Object.keys(opts.aggregators)) aggregator.append((0, jquery.default)("<option>").val(x).html(x));
			const orderTitle = (axis, order) => {
				const ls = opts.localeStrings;
				const sortedBy = {
					key_a_to_z: ls.tipOrderByName,
					value_a_to_z: ls.tipOrderByTotalUp,
					value_z_to_a: ls.tipOrderByTotalDown
				}[order];
				return `${axis === "rows" ? ls.tipRows : ls.tipColumns}: ${sortedBy}\n${ls.tipOrderChange}`;
			};
			const orderArrow = (className, order, axis, symbol) => {
				const describe = (arrow, current) => arrow.attr({
					title: orderTitle(axis, current),
					"aria-label": orderTitle(axis, current)
				});
				return describe((0, jquery.default)("<a>", { role: "button" }).addClass(className).data("order", order).html(ordering[order][symbol]).on("click", function() {
					const next = ordering[(0, jquery.default)(this).data("order")].next;
					(0, jquery.default)(this).data("order", next);
					(0, jquery.default)(this).html(ordering[next][symbol]);
					describe((0, jquery.default)(this), next);
					refresh();
				}), order);
			};
			const rowOrderArrow = orderArrow("pvtRowOrder", opts.rowOrder, "rows", "rowSymbol");
			const colOrderArrow = orderArrow("pvtColOrder", opts.colOrder, "cols", "colSymbol");
			const valsCell = (0, jquery.default)("<td>").addClass("pvtVals pvtUiCell").appendTo(tr1).append(aggregator).append(rowOrderArrow).append(colOrderArrow).append((0, jquery.default)("<br>"));
			(0, jquery.default)("<td>").addClass("pvtAxisContainer pvtHorizList pvtCols pvtUiCell").appendTo(tr1);
			const tr2 = (0, jquery.default)("<tr>").appendTo(uiTable);
			tr2.append((0, jquery.default)("<td>").addClass("pvtAxisContainer pvtRows pvtUiCell").attr("valign", "top"));
			const pivotTable = (0, jquery.default)("<td>").attr("valign", "top").addClass("pvtRendererArea").appendTo(tr2);
			const columnTip = opts.localeStrings.tipColumnFilter;
			const totalsTip = opts.localeStrings.tipRowTotals;
			const totalsName = (0, jquery.default)("<span>").html(opts.localeStrings.totals).text();
			const filterPopup = createExpressionPopup(pivotTable, opts.localeStrings);
			const fromKeyboard = (e) => {
				var _e$originalEvent;
				return ((_e$originalEvent = e.originalEvent) === null || _e$originalEvent === void 0 ? void 0 : _e$originalEvent.detail) === 0;
			};
			pivotTable.on("click", "th.pvtColLeaf > button.pvtColFilter", function(e) {
				var _columnFilters$get$te, _columnFilters$get;
				const trigger = (0, jquery.default)(this);
				const key = shownColKeys[pivotTable.find("th.pvtColLeaf").index(trigger.closest("th"))];
				if (!key) return;
				const label = columnLabel(key);
				filterPopup.toggle({
					trigger,
					title: label,
					tip: columnTip,
					applied: (_columnFilters$get$te = (_columnFilters$get = columnFilters.get(label)) === null || _columnFilters$get === void 0 ? void 0 : _columnFilters$get.text) !== null && _columnFilters$get$te !== void 0 ? _columnFilters$get$te : "",
					apply: (typed, test, hadFocus) => {
						if (test) columnFilters.set(label, {
							text: typed,
							test
						});
						else columnFilters.delete(label);
						if (hadFocus) refocusColumn = label;
						refresh();
					}
				}, fromKeyboard(e));
			});
			pivotTable.on("click", "button.pvtRowTotalsFilter", function(e) {
				var _rowTotals$text;
				filterPopup.toggle({
					trigger: (0, jquery.default)(this),
					title: totalsName,
					tip: totalsTip,
					applied: (_rowTotals$text = rowTotals === null || rowTotals === void 0 ? void 0 : rowTotals.text) !== null && _rowTotals$text !== void 0 ? _rowTotals$text : "",
					apply: (typed, test, hadFocus) => {
						rowTotals = test ? {
							text: typed,
							test
						} : null;
						if (hadFocus) refocusTotals = true;
						refresh();
					}
				}, fromKeyboard(e));
			});
			const exportButtons = /* @__PURE__ */ new Map();
			for (const format of new Set(opts.exportFormats)) {
				if (format !== "csv" && format !== "xlsx") continue;
				const label = format === "csv" ? "CSV" : "Excel";
				const name = `${opts.localeStrings.tipExport}: ${label}`;
				exportButtons.set(format, (0, jquery.default)("<button>").attr({
					type: "button",
					title: name,
					"aria-label": name
				}).addClass("pvtExportButton").text(label).on("click", () => {
					var _opts$rendererOptions, _opts$rendererOptions2;
					if (!shownData) return;
					const { rowTotals: withRowTotals, colTotals: withColTotals } = (_opts$rendererOptions = (_opts$rendererOptions2 = opts.rendererOptions) === null || _opts$rendererOptions2 === void 0 ? void 0 : _opts$rendererOptions2.table) !== null && _opts$rendererOptions !== void 0 ? _opts$rendererOptions : {};
					exportGrid(pivotGrid(shownData, {
						rowTotals: withRowTotals,
						colTotals: withColTotals,
						totalsLabel: totalsName
					}), format, opts.exportFileName);
				}));
			}
			const updateExportButtons = () => {
				var _exportButtons$get;
				return (_exportButtons$get = exportButtons.get("xlsx")) === null || _exportButtons$get === void 0 ? void 0 : _exportButtons$get.prop("hidden", !getXlsx());
			};
			if (exportButtons.size > 0) {
				const exportBar = (0, jquery.default)("<div>").addClass("pvtExport");
				for (const button of exportButtons.values()) exportBar.append(button);
				rendererControl.append(exportBar);
				updateExportButtons();
			}
			const decorateColumns = () => {
				const leaves = pivotTable.find("th.pvtColLeaf");
				if (!opts.showUI || shownColKeys.length === 0 || leaves.length !== shownColKeys.length) return;
				leaves.each((i, th) => {
					var _columnFilters$get2;
					const label = columnLabel(shownColKeys[i]);
					const text = (_columnFilters$get2 = columnFilters.get(label)) === null || _columnFilters$get2 === void 0 ? void 0 : _columnFilters$get2.text;
					const name = `${columnTip}: ${label}${text ? ` (${text})` : ""}`;
					const button = document.createElement("button");
					button.type = "button";
					button.className = text ? "pvtColFilter pvtFilteredAttribute" : "pvtColFilter";
					button.setAttribute("aria-haspopup", "dialog");
					button.setAttribute("aria-expanded", "false");
					button.setAttribute("aria-label", name);
					button.title = name;
					th.appendChild(button);
					if (label === refocusColumn) button.focus();
				});
			};
			const decorateTotals = () => {
				const header = pivotTable.find("th.pvtRowTotalLabel");
				if (!opts.showUI || header.length !== 1) return;
				const text = rowTotals === null || rowTotals === void 0 ? void 0 : rowTotals.text;
				const name = text ? `${totalsTip} (${text})` : totalsTip;
				const button = document.createElement("button");
				button.type = "button";
				button.className = text ? "pvtColFilter pvtRowTotalsFilter pvtFilteredAttribute" : "pvtColFilter pvtRowTotalsFilter";
				button.setAttribute("aria-haspopup", "dialog");
				button.setAttribute("aria-expanded", "false");
				button.setAttribute("aria-label", name);
				button.title = name;
				header[0].appendChild(button);
				if (refocusTotals) button.focus();
			};
			if (unusedVertical) {
				uiTable.find("tr:nth-child(1)").prepend(rendererControl);
				uiTable.find("tr:nth-child(2)").prepend(unused);
			} else uiTable.prepend((0, jquery.default)("<tr>").append(rendererControl).append(unused));
			el.empty().append(uiTable);
			for (const x of opts.cols) el.find(".pvtCols").append(el.find(`.axis_${shownInDragDrop.indexOf(x)}`));
			for (const x of opts.rows) el.find(".pvtRows").append(el.find(`.axis_${shownInDragDrop.indexOf(x)}`));
			if (opts.aggregatorName != null) el.find(".pvtAggregator").val(opts.aggregatorName);
			if (opts.rendererName != null) el.find(".pvtRenderer").val(opts.rendererName);
			if (!opts.showUI) el.find(".pvtUiCell").hide();
			let initialRender = true;
			const refreshDelayed = () => {
				var _opts$aggregators$agg, _rowTotals$text2, _opts$onRefresh;
				const subopts = {
					derivedAttributes: {},
					localeStrings: opts.localeStrings,
					rendererOptions: opts.rendererOptions,
					sorters: opts.sorters,
					cols: [],
					rows: [],
					dataClass: opts.dataClass
				};
				const aggregatorName = aggregator.val();
				let numInputsToProcess = (_opts$aggregators$agg = opts.aggregators[aggregatorName]([])().numInputs) !== null && _opts$aggregators$agg !== void 0 ? _opts$aggregators$agg : 0;
				let vals = [];
				el.find(".pvtRows li span.pvtAttr").each(function() {
					subopts.rows.push((0, jquery.default)(this).data("attrName"));
				});
				el.find(".pvtCols li span.pvtAttr").each(function() {
					subopts.cols.push((0, jquery.default)(this).data("attrName"));
				});
				el.find(".pvtVals select.pvtAttrDropdown").each(function() {
					if (numInputsToProcess === 0) (0, jquery.default)(this).remove();
					else {
						numInputsToProcess--;
						if ((0, jquery.default)(this).val() !== "") vals.push((0, jquery.default)(this).val());
					}
				});
				if (numInputsToProcess !== 0) for (let x = 0; x < numInputsToProcess; x++) {
					const newDropdown = (0, jquery.default)("<select>").addClass("pvtAttrDropdown").append((0, jquery.default)("<option>")).on("change", () => refresh());
					for (const attr of shownInAggregators) newDropdown.append((0, jquery.default)("<option>").val(attr).text(attr));
					valsCell.append(newDropdown);
				}
				if (initialRender) {
					vals = opts.vals;
					el.find(".pvtVals select.pvtAttrDropdown").each(function(i) {
						(0, jquery.default)(this).val(vals[i]);
					});
					initialRender = false;
				}
				subopts.aggregatorName = aggregatorName;
				subopts.vals = vals;
				subopts.aggregator = opts.aggregators[aggregatorName](vals);
				const draw = opts.renderers[renderer.val()];
				shownColKeys = [];
				shownData = null;
				subopts.renderer = (pivotData, rendererOptions) => {
					shownData = pivotData;
					if (opts.showUI && pivotData.colAttrs.length > 0) shownColKeys = [...pivotData.getColKeys()];
					return draw(pivotData, rendererOptions);
				};
				subopts.rowOrder = rowOrderArrow.data("order");
				subopts.colOrder = colOrderArrow.data("order");
				const exclusions = {};
				el.find("input.pvtFilter").not(":checked").each(function() {
					var _exclusions$attr;
					const [attr, value] = (0, jquery.default)(this).data("filter");
					((_exclusions$attr = exclusions[attr]) !== null && _exclusions$attr !== void 0 ? _exclusions$attr : exclusions[attr] = []).push(value);
				});
				const inclusions = {};
				el.find("input.pvtFilter:checked").each(function() {
					var _inclusions$attr;
					const [attr, value] = (0, jquery.default)(this).data("filter");
					if (exclusions[attr] != null) ((_inclusions$attr = inclusions[attr]) !== null && _inclusions$attr !== void 0 ? _inclusions$attr : inclusions[attr] = []).push(value);
				});
				const expressionTests = [...expressions].map(([attr, { test }]) => [attr, test]);
				const excluded = Object.keys(exclusions).filter((attr) => !expressions.has(attr)).map((attr) => [attr, new Set(exclusions[attr])]);
				subopts.filter = (record) => {
					if (!opts.filter(record)) return false;
					for (const [attr, values] of excluded) {
						var _record$attr2;
						if (values.has("" + ((_record$attr2 = record[attr]) !== null && _record$attr2 !== void 0 ? _record$attr2 : "null"))) return false;
					}
					for (const [attr, test] of expressionTests) if (!test(record[attr])) return false;
					return true;
				};
				if ((rowTotals || columnFilters.size > 0) && subopts.rows.length > 0) {
					const totalsTest = rowTotals === null || rowTotals === void 0 ? void 0 : rowTotals.test;
					const baseFilter = subopts.filter;
					const probe = new opts.dataClass(materializedInput, subopts);
					const colKeys = subopts.cols.length > 0 ? probe.getColKeys() : [];
					const columnTests = [];
					for (const colKey of colKeys) {
						const applied = columnFilters.get(columnLabel(colKey));
						if (applied) columnTests.push([colKey, applied.test]);
					}
					const hidden = /* @__PURE__ */ new Set();
					for (const rowKey of probe.getRowKeys()) if (totalsTest && !totalsTest(probe.getAggregator(rowKey, []).value()) || columnTests.some(([colKey, test]) => !test(probe.getAggregator(rowKey, colKey).value()))) hidden.add(flatten(rowKey));
					const rowAttrs = subopts.rows;
					subopts.filter = (record) => baseFilter(record) && !hidden.has(flatten(rowAttrs.map((a) => {
						var _record$a;
						return (_record$a = record[a]) !== null && _record$a !== void 0 ? _record$a : "null";
					})));
					if (columnTests.length > 0) {
						const allColumns = colKeys;
						const dataClass = opts.dataClass;
						subopts.dataClass = class extends dataClass {
							constructor(input, options) {
								super(input, options);
								for (const colKey of allColumns) {
									const flatKey = flatten(colKey);
									if (this.colTotals[flatKey]) continue;
									this.colKeys.push(colKey);
									this.colTotals[flatKey] = this.aggregator(this, [], colKey);
								}
							}
						};
					}
				}
				pivotTable.pivot(materializedInput, subopts);
				updateExportButtons();
				decorateColumns();
				decorateTotals();
				refocusColumn = null;
				refocusTotals = false;
				const pivotUIOptions = jquery.default.extend({}, opts, {
					cols: subopts.cols,
					rows: subopts.rows,
					colOrder: subopts.colOrder,
					rowOrder: subopts.rowOrder,
					vals,
					exclusions,
					inclusions,
					expressions: Object.fromEntries([...expressions].map(([attr, { text }]) => [attr, text])),
					rowTotalsExpression: (_rowTotals$text2 = rowTotals === null || rowTotals === void 0 ? void 0 : rowTotals.text) !== null && _rowTotals$text2 !== void 0 ? _rowTotals$text2 : "",
					columnExpressions: Object.fromEntries([...columnFilters].map(([label, { text }]) => [label, text])),
					inclusionsInfo: inclusions,
					aggregatorName,
					rendererName: renderer.val()
				});
				el.data("pivotUIOptions", pivotUIOptions);
				saveState(opts.storageKey, pivotUIOptions);
				if (opts.autoSortUnusedAttrs) {
					const unusedAttrsContainer = el.find("td.pvtUnused.pvtAxisContainer");
					const items = unusedAttrsContainer.children("li").get().sort((a, b) => naturalSort((0, jquery.default)(a).text(), (0, jquery.default)(b).text()));
					unusedAttrsContainer.append(items);
				}
				pivotTable.css("opacity", 1);
				(_opts$onRefresh = opts.onRefresh) === null || _opts$onRefresh === void 0 || _opts$onRefresh.call(opts, pivotUIOptions);
			};
			const refresh = () => {
				pivotTable.css("opacity", .5);
				setTimeout(refreshDelayed, 10);
			};
			refresh();
			el.find(".pvtAxisContainer").sortable({
				update: (_e, ui) => {
					if (ui.sender == null) refresh();
				},
				connectWith: el.find(".pvtAxisContainer"),
				items: "li",
				placeholder: "pvtPlaceholder"
			});
		} catch (e) {
			logError(e);
			el.html(opts.localeStrings.uiRenderError);
		}
		return el;
	}
	jquery.default.fn.pivotUI = function(input, inputOpts, overwrite, locale) {
		return pivotUI(this, input, inputOpts, overwrite, locale);
	};
	// src/pivot.ts
	jquery.default.pivotUtilities = {
		aggregatorTemplates,
		aggregators,
		renderers,
		derivers,
		locales,
		naturalSort,
		numberFormat,
		sortAs,
		PivotData,
		extractState,
		loadState,
		saveState,
		clearSavedState
	};
	/**
	* Pivot Table core: create PivotData object and call Renderer on it
	*/
	jquery.default.fn.pivot = function(input, inputOpts, locale = "en") {
		if (locales[locale] == null) locale = "en";
		const defaults = {
			cols: [],
			rows: [],
			vals: [],
			rowOrder: "key_a_to_z",
			colOrder: "key_a_to_z",
			dataClass: PivotData,
			filter: () => true,
			aggregator: aggregatorTemplates.count()(),
			aggregatorName: "Count",
			sorters: {},
			derivedAttributes: {},
			renderer: pivotTableRenderer
		};
		const localeStrings = jquery.default.extend(true, {}, locales.en.localeStrings, locales[locale].localeStrings);
		const localeDefaults = {
			rendererOptions: { localeStrings },
			localeStrings
		};
		const opts = jquery.default.extend(true, {}, localeDefaults, jquery.default.extend({}, defaults, inputOpts));
		let result;
		try {
			const pivotData = new opts.dataClass(input, opts);
			try {
				result = opts.renderer(pivotData, opts.rendererOptions);
			} catch (e) {
				console.error(e instanceof Error ? e.stack : e);
				result = (0, jquery.default)("<span>").html(opts.localeStrings.renderError);
			}
		} catch (e) {
			console.error(e instanceof Error ? e.stack : e);
			result = (0, jquery.default)("<span>").html(opts.localeStrings.computeError);
		}
		const x = this[0];
		while (x.hasChildNodes()) x.removeChild(x.lastChild);
		return this.append(result);
	};
	exports.PivotData = PivotData;
	exports.aggregatorTemplates = aggregatorTemplates;
	exports.aggregators = aggregators;
	exports.clearSavedState = clearSavedState;
	exports.derivers = derivers;
	exports.extractState = extractState;
	exports.loadState = loadState;
	exports.locales = locales;
	exports.naturalSort = naturalSort;
	exports.numberFormat = numberFormat;
	exports.renderers = renderers;
	exports.saveState = saveState;
	exports.sortAs = sortAs;
});

//# sourceMappingURL=pivottablexp.js.map