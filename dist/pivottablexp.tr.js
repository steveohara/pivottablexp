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
	// src/locales/tr.ts
	var nf = jquery.default.pivotUtilities.numberFormat;
	var tpl = jquery.default.pivotUtilities.aggregatorTemplates;
	var r = jquery.default.pivotUtilities.renderers;
	var gcr = jquery.default.pivotUtilities.gchart_renderers;
	var d3r = jquery.default.pivotUtilities.d3_renderers;
	var c3r = jquery.default.pivotUtilities.c3_renderers;
	var frFmt = nf({
		thousandsSep: ".",
		decimalSep: ","
	});
	var frFmtInt = nf({
		digitsAfterDecimal: 0,
		thousandsSep: ".",
		decimalSep: ","
	});
	var frFmtPct = nf({
		digitsAfterDecimal: 2,
		scaler: 100,
		suffix: "%",
		thousandsSep: ".",
		decimalSep: ","
	});
	jquery.default.pivotUtilities.locales.tr = {
		localeStrings: {
			renderError: "PivotTable sonuçlarını oluştuturken hata oluştu",
			computeError: "PivotTable sonuçlarını işlerken hata oluştu",
			uiRenderError: "PivotTable UI sonuçlarını oluştuturken hata oluştu",
			selectAll: "Tümünü Seç",
			selectNone: "Tümünü Bırak",
			tooMany: "(listelemek için fazla)",
			filterResults: "Sonuçları filtrele",
			totals: "Toplam",
			vs: "vs",
			by: "ile",
			tipSelectAll: "Gösterilen tüm değerleri işaretle",
			tipSelectNone: "Gösterilen tüm değerlerin işaretini kaldır",
			tipApply: "Filtreyi uygula ve kapat",
			tipCancel: "Değişiklikleri at ve kapat",
			tipRows: "Satırlar",
			tipColumns: "Sütunlar",
			tipOrderByName: "ada göre sıralı, A'dan Z'ye",
			tipOrderByTotalUp: "toplama göre sıralı, düşükten yükseğe",
			tipOrderByTotalDown: "toplama göre sıralı, yüksekten düşüğe",
			tipOrderChange: "Sıralamayı değiştirmek için tıklayın",
			tipToggleControls: "Denetimleri göster/gizle",
			tipRowTotals: "Yalnızca toplamı ifadeyi sağlayan satırları göster",
			tipColumnFilter: "Yalnızca bu sütundaki değeri ifadeyi sağlayan satırları göster",
			tipExport: "Tabloyu görüntülendiği gibi, geçerli filtrelerle indir"
		},
		aggregators: {
			Sayı: tpl.count(frFmtInt),
			"Benzersiz değerler sayısı": tpl.countUnique(frFmtInt),
			"Benzersiz değerler listesi": tpl.listUnique(", "),
			Toplam: tpl.sum(frFmt),
			"Toplam (tam sayı)": tpl.sum(frFmtInt),
			Ortalama: tpl.average(frFmt),
			Min: tpl.min(frFmt),
			Maks: tpl.max(frFmt),
			"Miktarların toplamı": tpl.sumOverSum(frFmt),
			"%80 daha yüksek": tpl.sumOverSumBound80(true, frFmt),
			"%80 daha düşük": tpl.sumOverSumBound80(false, frFmt),
			"Toplam oranı (toplam)": tpl.fractionOf(tpl.sum(), "total", frFmtPct),
			"Satır oranı (toplam)": tpl.fractionOf(tpl.sum(), "row", frFmtPct),
			"Sütunun oranı (toplam)": tpl.fractionOf(tpl.sum(), "col", frFmtPct),
			"Toplam oranı (sayı)": tpl.fractionOf(tpl.count(), "total", frFmtPct),
			"Satır oranı (sayı)": tpl.fractionOf(tpl.count(), "row", frFmtPct),
			"Sütunun oranı (sayı)": tpl.fractionOf(tpl.count(), "col", frFmtPct)
		},
		renderers: {
			Tablo: r["Table"],
			"Tablo (Çubuklar)": r["Table Barchart"],
			"İlgi haritası": r["Heatmap"],
			"Satır ilgi haritası": r["Row Heatmap"],
			"Sütun ilgi haritası": r["Col Heatmap"]
		}
	};
	if (gcr) jquery.default.pivotUtilities.locales.tr.gchart_renderers = {
		"Çizgi Grafiği": gcr["Line Chart"],
		"Bar Grafiği": gcr["Bar Chart"],
		"Yığılmış Çubuk Grafik ": gcr["Stacked Bar Chart"],
		"Alan Grafiği": gcr["Area Chart"]
	};
	if (d3r) jquery.default.pivotUtilities.locales.tr.d3_renderers = { "Hiyerarşik Alan Grafiği (Treemap)": d3r["Treemap"] };
	if (c3r) jquery.default.pivotUtilities.locales.tr.c3_renderers = {
		"Çizgi Grafiği": c3r["Line Chart"],
		"Bar Grafiği": c3r["Bar Chart"],
		"Yığılmış Çubuk Grafik ": c3r["Stacked Bar Chart"],
		"Alan Grafiği": c3r["Area Chart"]
	};
});

//# sourceMappingURL=pivottablexp.tr.js.map