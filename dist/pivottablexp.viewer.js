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
	// src/viewer.ts
	var STATE_ELEMENT_ID = "pivotState";
	var linkPattern = /^<a\s+href=(["'])(https?:\/\/[^"'<>]*)\1(?:\s+target=(["'])_blank\3)?\s*>([^<]*)<\/a>$/i;
	/** Turns the text of the elements into a link, when it is a plain http(s) link */
	function linkify(elems) {
		elems.each(function() {
			const elem = (0, jquery.default)(this);
			const arrows = elem.children(".pvtColFilter");
			if (elem.children().length > arrows.length) return;
			const match = linkPattern.exec(elem.text().trim());
			if (!match) return;
			const link = (0, jquery.default)("<a>").attr("href", match[2]).text(match[4]);
			if (match[3]) link.attr({
				target: "_blank",
				rel: "noopener noreferrer"
			});
			arrows.detach();
			elem.empty().append(link).append(arrows);
		});
	}
	/**
	* The URL of the page, ignoring the numeric suffix that browsers add to
	* re-downloaded files, e.g. "report (1).html"
	*/
	function defaultStorageKey() {
		return document.location.href.split("#")[0].replace(/((%20)| )*[(][0-9]+[)][.]html$/, ".html") + "pivotdatakey";
	}
	function readEmbeddedState() {
		var _document$getElementB;
		const text = (_document$getElementB = document.getElementById(STATE_ELEMENT_ID)) === null || _document$getElementB === void 0 ? void 0 : _document$getElementB.textContent;
		if (text == null || text.trim().length === 0) return null;
		try {
			return jquery.default.pivotUtilities.extractState(JSON.parse(text));
		} catch (e) {
			console.error(e instanceof Error ? e.stack : e);
			return null;
		}
	}
	/** A copy of the page with the given state embedded, as an HTML string */
	function buildPage(page, state) {
		const copy = page.cloneNode(true);
		let script = copy.querySelector(`#${STATE_ELEMENT_ID}`);
		if (!script) {
			var _copy$querySelector;
			script = document.createElement("script");
			script.id = STATE_ELEMENT_ID;
			script.type = "application/json";
			((_copy$querySelector = copy.querySelector("head")) !== null && _copy$querySelector !== void 0 ? _copy$querySelector : copy).appendChild(script);
		}
		script.textContent = JSON.stringify(state).replace(/</g, "\\u003c");
		return "<!DOCTYPE html>\n" + copy.outerHTML;
	}
	function downloadPage(html, fileName) {
		const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
		const link = (0, jquery.default)("<a>").attr({
			href: url,
			download: fileName
		}).appendTo("body");
		link[0].click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(url), 1e3);
	}
	/** Lets the user choose where to save where the browser supports it, otherwise downloads */
	function writePage(html, fileName) {
		if (!window.showSaveFilePicker) return downloadPage(html, fileName);
		return window.showSaveFilePicker({
			suggestedName: fileName,
			types: [{
				description: "HTML File",
				accept: { "text/html": [".html"] }
			}]
		}).then(async (handle) => {
			const writable = await handle.createWritable();
			await writable.write(html);
			await writable.close();
		}).catch((err) => {
			if ((err === null || err === void 0 ? void 0 : err.name) === "AbortError") return;
			console.error(err);
			downloadPage(html, fileName);
		});
	}
	function pivotViewer(el, input, inputOpts = {}) {
		var _opts$state, _locales$opts$locale;
		const defaultKeys = {
			save: "s",
			reset: "r",
			toggle: "h"
		};
		const opts = {
			storageKey: defaultStorageKey(),
			state: null,
			fileName: null,
			locale: "en",
			linkLabels: true,
			fitToWindow: true,
			pivotUI: {},
			...inputOpts
		};
		const keys = inputOpts.keys === false ? {} : {
			...defaultKeys,
			...inputOpts.keys
		};
		const page = document.documentElement.cloneNode(true);
		el.addClass("pvtViewer");
		if (opts.fitToWindow) (0, jquery.default)("body").addClass("pvtViewerPage");
		const utils = jquery.default.pivotUtilities;
		const userOnRefresh = opts.pivotUI.onRefresh;
		const keepFilterBoxesVisible = () => {
			el.find(".pvtFilterBox:visible").each(function() {
				var _box$offset$left, _box$offset, _box$outerWidth, _$$width;
				const box = (0, jquery.default)(this);
				const overflow = ((_box$offset$left = (_box$offset = box.offset()) === null || _box$offset === void 0 ? void 0 : _box$offset.left) !== null && _box$offset$left !== void 0 ? _box$offset$left : 0) + ((_box$outerWidth = box.outerWidth()) !== null && _box$outerWidth !== void 0 ? _box$outerWidth : 0) + 10 - ((_$$width = (0, jquery.default)(window).width()) !== null && _$$width !== void 0 ? _$$width : 0);
				if (overflow > 0) box.css("left", Math.max(0, (parseFloat(box.css("left")) || 0) - overflow));
			});
		};
		const fit = () => {
			var _cell$offset, _$$height, _$$width2;
			if (!opts.fitToWindow) return;
			const cell = el.find("td.pvtRendererArea");
			if (!cell.length) return;
			const { left = 0, top = 0 } = (_cell$offset = cell.offset()) !== null && _cell$offset !== void 0 ? _cell$offset : {};
			cell.height(Math.max(((_$$height = (0, jquery.default)(window).height()) !== null && _$$height !== void 0 ? _$$height : 0) - top - 20, 50));
			cell.width(Math.max(((_$$width2 = (0, jquery.default)(window).width()) !== null && _$$width2 !== void 0 ? _$$width2 : 0) - left - 20, 50));
			keepFilterBoxesVisible();
		};
		const uiOpts = {
			renderers: jquery.default.extend({}, utils.renderers, utils.plotly_renderers, utils.c3_renderers),
			rowOrder: "value_z_to_a",
			colOrder: "value_z_to_a",
			sortAttributes: true,
			autoSortUnusedAttrs: true,
			unusedAttrsVertical: false,
			menuLimit: 2e3,
			exportFormats: ["csv", "xlsx"],
			exportFileName: document.title || "pivot",
			...opts.pivotUI,
			...(_opts$state = opts.state) !== null && _opts$state !== void 0 ? _opts$state : readEmbeddedState(),
			storageKey: opts.storageKey,
			onRefresh: (config) => {
				if (opts.linkLabels) linkify(el.find(".pvtRowLabel, .pvtColLabel"));
				fit();
				userOnRefresh === null || userOnRefresh === void 0 || userOnRefresh(config);
			}
		};
		let uiVisible = uiOpts.showUI !== false;
		const { locales } = jquery.default.pivotUtilities;
		const strings = jquery.default.extend({}, locales.en.localeStrings, (_locales$opts$locale = locales[opts.locale]) === null || _locales$opts$locale === void 0 ? void 0 : _locales$opts$locale.localeStrings, opts.pivotUI.localeStrings);
		const arrow = (0, jquery.default)("<div>", {
			class: "pvtToggleUI",
			title: strings.tipToggleControls
		}).appendTo("body");
		const toggle = () => {
			uiVisible = !uiVisible;
			el.find(".pvtUiCell").css("display", uiVisible ? "" : "none");
			arrow.toggleClass("pvtToggleHide", uiVisible).toggleClass("pvtToggleShow", !uiVisible);
			fit();
		};
		arrow.addClass(uiVisible ? "pvtToggleHide" : "pvtToggleShow").on("click", toggle);
		const save = () => {
			var _opts$fileName;
			const state = utils.extractState(el.data("pivotUIOptions"));
			const fileName = (_opts$fileName = opts.fileName) !== null && _opts$fileName !== void 0 ? _opts$fileName : (document.title || "pivot") + ".html";
			writePage(buildPage(page, state), fileName.replace(/[\\/:*?"<>|]/g, "_"));
		};
		const reset = () => {
			utils.clearSavedState(opts.storageKey);
			location.reload();
		};
		const actions = {
			save,
			reset,
			toggle
		};
		(0, jquery.default)(document).off("keydown.pvtViewer").on("keydown.pvtViewer", (e) => {
			var _e$key;
			if (!(e.metaKey || e.ctrlKey) || e.altKey || e.shiftKey) return;
			const pressed = ((_e$key = e.key) !== null && _e$key !== void 0 ? _e$key : "").toLowerCase();
			for (const [action, key] of Object.entries(keys)) if (key && key.toLowerCase() === pressed) {
				e.preventDefault();
				actions[action]();
				return;
			}
		});
		(0, jquery.default)(window).off("resize.pvtViewer").on("resize.pvtViewer", fit);
		el.on("click", ".pvtTriangle, .pvtColFilter", () => {
			setTimeout(keepFilterBoxesVisible, 0);
		});
		el.pivotUI(input, uiOpts, false, opts.locale);
		if (opts.linkLabels) linkify(el.find(".pvtCheckContainer span.value"));
		fit();
		el.data("pivotViewer", actions);
		return el;
	}
	jquery.default.fn.pivotViewer = function(input, inputOpts) {
		return pivotViewer(this, input, inputOpts);
	};
});

//# sourceMappingURL=pivottablexp.viewer.js.map