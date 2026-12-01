(function(global, factory) {
	typeof exports === "object" && typeof module !== "undefined" ? factory(require("jquery"), require("d3")) : typeof define === "function" && define.amd ? define(["jquery", "d3"], factory) : (global = typeof globalThis !== "undefined" ? globalThis : global || self, factory(global.jQuery, global.d3));
})(this, function(jquery, d3) {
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
	d3 = __toESM(d3);
	// src/d3_renderers.ts
	/** Adds the value to the tree, as a leaf at the given path */
	function addToTree(tree, path, value) {
		var _tree$children;
		if (path.length === 0) {
			tree.value = value;
			return;
		}
		(_tree$children = tree.children) !== null && _tree$children !== void 0 || (tree.children = []);
		const x = path.shift();
		for (const child of tree.children) if (child.name === x) {
			addToTree(child, path, value);
			return;
		}
		const newChild = { name: x };
		addToTree(newChild, path, value);
		tree.children.push(newChild);
	}
	jquery.default.pivotUtilities.d3_renderers = { Treemap(pivotData, inputOpts) {
		const opts = jquery.default.extend(true, {}, {
			localeStrings: {},
			d3: {
				width: () => (0, jquery.default)(window).width() / 1.4,
				height: () => (0, jquery.default)(window).height() / 1.4
			}
		}, inputOpts);
		const result = (0, jquery.default)("<div>").css({
			width: "100%",
			height: "100%"
		});
		const tree = {
			name: "All",
			children: []
		};
		for (const rowKey of pivotData.getRowKeys()) {
			const value = pivotData.getAggregator(rowKey, []).value();
			if (value != null) addToTree(tree, rowKey, value);
		}
		const color = d3.default.scale.category10();
		const width = opts.d3.width();
		const height = opts.d3.height();
		const treemap = d3.default.layout.treemap().size([width, height]).sticky(true).value((d) => d.size);
		d3.default.select(result[0]).append("div").style("position", "relative").style("width", width + "px").style("height", height + "px").datum(tree).selectAll(".node").data(treemap.padding([
			15,
			0,
			0,
			0
		]).value((d) => d.value).nodes).enter().append("div").attr("class", "node").style("background", (d) => d.children != null ? "lightgrey" : color(d.name)).text((d) => d.name).call(function() {
			this.style("left", (d) => d.x + "px").style("top", (d) => d.y + "px").style("width", (d) => Math.max(0, d.dx - 1) + "px").style("height", (d) => Math.max(0, d.dy - 1) + "px");
		});
		return result;
	} };
});

//# sourceMappingURL=pivottablexp.d3_renderers.js.map