import $ from "jquery";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/pivot";
import "../src/viewer";
import "../src/export_renderers";
import "../src/locales/fr";
import {
  exportGrid,
  getXlsx,
  pivotGrid,
  safeFileName,
  toCsv,
  toXlsx,
  type XlsxLibrary,
} from "../src/export";
import { PivotData } from "../src/pivotdata";
import type { PivotUIOptions } from "../src/types";

/*
 * Exporting the table as it is shown, as CSV or Excel.
 *
 * The data, worked out by hand. Count per region and quarter:
 *
 *        Q1  Q2   (total)
 *   E     2   .      2       (a dot is an empty cell: there is no record)
 *   N     4   2      6
 *   S     1   2      3
 *   W     .   1      1
 *  total  7   5     12
 */
const data = [
  ...[1, 1, 1, 1].map(() => ({ region: "N", quarter: "Q1" })),
  ...[1, 1].map(() => ({ region: "N", quarter: "Q2" })),
  { region: "S", quarter: "Q1" },
  { region: "S", quarter: "Q2" },
  { region: "S", quarter: "Q2" },
  { region: "E", quarter: "Q1" },
  { region: "E", quarter: "Q1" },
  { region: "W", quarter: "Q2" },
];

const pivot = (rows: string[], cols: string[]) => new PivotData(data, { rows, cols });

// A download is a blob and a click on a link. jsdom has neither a way to make a URL for a blob nor
// a file to save to, so both are replaced and what would have been saved is kept.
interface Saved {
  name: string;
  blob: Blob;
}
let saved: Saved[];
const realCreate = URL.createObjectURL;
const realRevoke = URL.revokeObjectURL;

beforeEach(() => {
  saved = [];
  const blobs = new Map<string, Blob>();
  URL.createObjectURL = (blob: Blob | MediaSource) => {
    const url = `blob:test/${blobs.size}`;
    blobs.set(url, blob as Blob);
    return url;
  };
  URL.revokeObjectURL = () => undefined;
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    saved.push({ name: this.download, blob: blobs.get(this.href) as Blob });
  });
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  URL.createObjectURL = realCreate;
  URL.revokeObjectURL = realRevoke;
  delete window.XLSX;
});

function bytes(blob: Blob): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(new Uint8Array(reader.result as ArrayBuffer));
    reader.onerror = () => reject(reader.error);
    reader.readAsArrayBuffer(blob);
  });
}

/** The text of a CSV download, and whether it began with the byte order mark */
async function csvOf(file: Saved) {
  const all = await bytes(file.blob);
  const bom = all[0] === 0xef && all[1] === 0xbb && all[2] === 0xbf;
  return { bom, text: new TextDecoder().decode(all.slice(bom ? 3 : 0)) };
}

describe("pivotGrid", () => {
  it("lays the table out as it is on the screen, with the totals", () => {
    expect(pivotGrid(pivot(["region"], ["quarter"]))).toEqual([
      ["quarter", "Q1", "Q2", "Totals"],
      ["region", "", "", ""],
      ["E", 2, "", 2],
      ["N", 4, 2, 6],
      ["S", 1, 2, 3],
      ["W", "", 1, 1],
      ["Totals", 7, 5, 12],
    ]);
  });

  it("follows the order of the rows and columns, which is the order shown", () => {
    const sorted = new PivotData(data, {
      rows: ["region"],
      cols: ["quarter"],
      rowOrder: "value_z_to_a",
      colOrder: "value_z_to_a",
    });
    const grid = pivotGrid(sorted);
    expect(grid[0]).toEqual(["quarter", "Q1", "Q2", "Totals"]); // Q1 has 7, Q2 has 5
    expect(grid.slice(2, 6).map((line) => line[0])).toEqual(["N", "S", "E", "W"]);
  });

  it("repeats the labels of every row attribute on each line", () => {
    const grid = pivotGrid(
      new PivotData(
        [
          { a: "x", b: "p", q: "Q1" },
          { a: "x", b: "r", q: "Q1" },
          { a: "y", b: "p", q: "Q2" },
        ],
        { rows: ["a", "b"], cols: ["q"] },
      ),
    );
    expect(grid).toEqual([
      ["", "q", "Q1", "Q2", "Totals"],
      ["a", "b", "", "", ""],
      ["x", "p", 1, "", 1],
      ["x", "r", 1, "", 1],
      ["y", "p", "", 1, 1],
      ["Totals", "", 2, 1, 3],
    ]);
  });

  it("has a line of labels for each column attribute", () => {
    const grid = pivotGrid(
      new PivotData(
        [
          { r: "a", y: "2020", q: "Q1" },
          { r: "a", y: "2021", q: "Q2" },
        ],
        { rows: ["r"], cols: ["y", "q"] },
      ),
    );
    expect(grid).toEqual([
      ["y", "2020", "2021", "Totals"],
      ["q", "Q1", "Q2", ""],
      ["r", "", "", ""],
      ["a", 1, 1, 2],
      ["Totals", 1, 1, 2],
    ]);
  });

  it("has only a Totals column when there are no column attributes", () => {
    expect(pivotGrid(pivot(["region"], []))).toEqual([
      ["region", "Totals"],
      ["E", 2],
      ["N", 6],
      ["S", 3],
      ["W", 1],
      ["Totals", 12],
    ]);
  });

  it("has only a Totals line when there are no row attributes", () => {
    expect(pivotGrid(pivot([], ["quarter"]))).toEqual([
      ["quarter", "Q1", "Q2", "Totals"],
      ["Totals", 7, 5, 12],
    ]);
  });

  it("is the grand total alone when there are no attributes", () => {
    expect(pivotGrid(pivot([], []))).toEqual([["Totals", 12]]);
  });

  it("leaves out the totals the table leaves out, but never all the values", () => {
    const grid = pivotGrid(pivot(["region"], ["quarter"]), { rowTotals: false, colTotals: false });
    expect(grid).toEqual([
      ["quarter", "Q1", "Q2"],
      ["region", "", ""],
      ["E", 2, ""],
      ["N", 4, 2],
      ["S", 1, 2],
      ["W", "", 1],
    ]);
    // the table keeps the only line there is when it has no row attribute
    expect(pivotGrid(pivot([], ["quarter"]), { rowTotals: false, colTotals: false })).toEqual([
      ["quarter", "Q1", "Q2"],
      ["Totals", 7, 5],
    ]);
  });

  it("uses the label it is given for the totals", () => {
    const grid = pivotGrid(pivot(["region"], ["quarter"]), { totalsLabel: "Totaux" });
    expect(grid[0][3]).toBe("Totaux");
    expect(grid[grid.length - 1][0]).toBe("Totaux");
  });

  it("gives numbers, not the text they are shown as", () => {
    const sum = $.pivotUtilities.aggregators["Sum"](["n"]);
    const grid = pivotGrid(
      new PivotData([{ k: "a", n: 1234.5 }], { rows: ["k"], aggregator: sum, vals: ["n"] }),
    );
    expect(grid[1]).toEqual(["a", 1234.5]);
  });

  it("makes a value that is not a number an empty cell", () => {
    const grid = pivotGrid(
      new PivotData([{ k: "a" }], {
        rows: ["k"],
        aggregator: () => ({
          push: () => undefined,
          value: () => NaN,
          format: () => "",
        }),
      }),
    );
    expect(grid[1]).toEqual(["a", ""]);
  });
});

describe("the example in the README", () => {
  it("is what the CSV file holds", () => {
    const records = [
      { color: "blue", shape: "circle" },
      { color: "red", shape: "triangle" },
    ];
    const grid = pivotGrid(new PivotData(records, { rows: ["color"], cols: ["shape"] }));
    expect(toCsv(grid)).toBe(
      [
        "shape,circle,triangle,Totals",
        "color,,,",
        "blue,1,,1",
        "red,,1,1",
        "Totals,1,1,2",
        "",
      ].join("\r\n"),
    );
  });
});

describe("toCsv", () => {
  it("separates fields with commas and lines with CRLF, and ends with a line end", () => {
    expect(
      toCsv([
        ["a", 1, 2.5],
        ["", -3, "x"],
      ]),
    ).toBe("a,1,2.5\r\n,-3,x\r\n");
  });

  it("quotes a field with a comma, a quote or a line break, and doubles the quotes", () => {
    expect(toCsv([["a,b", 'say "hi"', "one\ntwo", "one\r\ntwo", "plain"]])).toBe(
      '"a,b","say ""hi""","one\ntwo","one\r\ntwo",plain\r\n',
    );
  });

  it("keeps a spreadsheet from running text as a formula", () => {
    expect(toCsv([["=1+1", "+A1", "-1+2", "@SUM(A1)", "\tx", "\rx"]])).toBe(
      "'=1+1,'+A1,'-1+2,'@SUM(A1),'\tx,\"'\rx\"\r\n",
    );
  });

  it("leaves a number, or text that is only a number, as it is", () => {
    expect(toCsv([[-5, "-5", "+3", "-1.5", "-.5", "1e5", "-1E-5", "plain"]])).toBe(
      "-5,-5,+3,-1.5,-.5,1e5,-1E-5,plain\r\n",
    );
    // but not text that merely starts like one
    expect(toCsv([["-5 to 5", "-"]])).toBe("'-5 to 5,'-\r\n");
  });

  it("keeps text that is not Latin as it is", () => {
    expect(toCsv([["Zoë", "東京"]])).toBe("Zoë,東京\r\n");
  });
});

describe("toXlsx", () => {
  const fake = () => {
    const calls: { rows?: unknown[][]; sheet?: string; options?: unknown } = {};
    const lib: XlsxLibrary = {
      utils: {
        aoa_to_sheet: (rows) => ((calls.rows = rows), { sheet: true }),
        book_new: () => ({ book: true }),
        book_append_sheet: (_book, _sheet, name) => void (calls.sheet = name),
      },
      write: (_book, options) => ((calls.options = options), new Uint8Array([80, 75])),
    };
    return { lib, calls };
  };

  it("hands the cells to the library, with no cell for an empty text", async () => {
    const { lib, calls } = fake();
    const blob = toXlsx(
      [
        ["=1+1", 2],
        ["", 0],
      ],
      lib,
    );
    // text stays text (the library makes a text cell of it, never a formula) and 0 is a value
    expect(calls.rows).toEqual([
      ["=1+1", 2],
      [null, 0],
    ]);
    expect(calls.sheet).toBe("Pivot");
    expect(calls.options).toEqual({ bookType: "xlsx", type: "array" });
    expect(blob.type).toBe("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    expect(Array.from(await bytes(blob))).toEqual([80, 75]);
  });
});

describe("getXlsx", () => {
  it("is null until the page has loaded SheetJS, and is found whenever it is loaded", () => {
    expect(getXlsx()).toBeNull();
    window.XLSX = {} as XlsxLibrary; // not the library
    expect(getXlsx()).toBeNull();
    const lib = { utils: { aoa_to_sheet: () => 0 }, write: () => "" } as unknown as XlsxLibrary;
    window.XLSX = lib;
    expect(getXlsx()).toBe(lib);
  });
});

describe("safeFileName", () => {
  it("removes what a file system refuses, and falls back to pivot", () => {
    expect(safeFileName("Sales: Q1/Q2?")).toBe("Sales_ Q1_Q2_");
    expect(safeFileName("a\u0001b")).toBe("a_b");
    expect(safeFileName("  ..report.. ")).toBe("report");
    expect(safeFileName("")).toBe("pivot");
    expect(safeFileName(null)).toBe("pivot");
    expect(safeFileName("...")).toBe("pivot");
  });
});

describe("exportGrid", () => {
  it("downloads a CSV file with the extension added, starting with a byte order mark", async () => {
    expect(exportGrid([["a", 1]], "csv", "My report")).toBe(true);
    expect(saved).toHaveLength(1);
    expect(saved[0].name).toBe("My report.csv");
    expect(saved[0].blob.type).toBe("text/csv;charset=utf-8");
    expect(await csvOf(saved[0])).toEqual({ bom: true, text: "a,1\r\n" });
  });

  it("downloads an Excel file when SheetJS is loaded", async () => {
    window.XLSX = {
      utils: { aoa_to_sheet: () => 0, book_new: () => 0, book_append_sheet: () => undefined },
      write: () => new Uint8Array([1, 2, 3]),
    };
    expect(exportGrid([["a"]], "xlsx", "r")).toBe(true);
    expect(saved[0].name).toBe("r.xlsx");
    expect(Array.from(await bytes(saved[0].blob))).toEqual([1, 2, 3]);
  });

  it("saves nothing for Excel without SheetJS, and says so", () => {
    expect(exportGrid([["a"]], "xlsx", "r")).toBe(false);
    expect(saved).toHaveLength(0);
  });

  it("does not leave the link in the page", () => {
    exportGrid([["a"]], "csv", "r");
    expect(document.querySelector("a[download]")).toBeNull();
  });
});

describe("the buttons of pivotUI", () => {
  let container: JQuery;

  /** Renders, and waits for the table, which is drawn a moment after pivotUI returns */
  function render(opts: PivotUIOptions = {}, locale?: string) {
    container = $("<div>").appendTo(document.body);
    return new Promise<PivotUIOptions>((resolve) => {
      container.pivotUI(
        data,
        {
          rows: ["region"],
          cols: ["quarter"],
          exportFormats: ["csv", "xlsx"],
          ...opts,
          onRefresh: (c) => resolve(c),
        },
        false,
        locale,
      );
    });
  }

  const button = (label: string) =>
    container.find("button.pvtExportButton").filter((_, b) => $(b).text() === label);
  const fakeXlsx = (rows: { value?: unknown[][] }): XlsxLibrary => ({
    utils: {
      aoa_to_sheet: (r) => ((rows.value = r), 0),
      book_new: () => 0,
      book_append_sheet: () => undefined,
    },
    write: () => new Uint8Array([1]),
  });

  afterEach(() => {
    container?.remove();
    $(".pvtToggleUI").remove();
    document.title = "";
  });

  it("are not there unless asked for", async () => {
    await render({ exportFormats: undefined });
    expect(container.find(".pvtExport")).toHaveLength(0);
    container.remove();
    await render({ exportFormats: [] });
    expect(container.find(".pvtExport")).toHaveLength(0);
  });

  it("are real buttons, named and with a tooltip, under the renderer menu", async () => {
    window.XLSX = fakeXlsx({});
    await render();
    const bar = container.find(".pvtRendererControl .pvtExport");
    expect(bar).toHaveLength(1);
    const csv = button("CSV");
    expect(csv[0].tagName).toBe("BUTTON");
    expect(csv.attr("type")).toBe("button");
    const tip = "Download the table as it is shown, with the current filters: CSV";
    expect(csv.attr("title")).toBe(tip);
    expect(csv.attr("aria-label")).toBe(tip);
    expect(button("Excel").attr("title")).toBe(tip.replace("CSV", "Excel"));
  });

  it("can be limited to one format, and a format listed twice is one button", async () => {
    await render({ exportFormats: ["csv", "csv"] });
    expect(container.find("button.pvtExportButton")).toHaveLength(1);
    expect(button("CSV")).toHaveLength(1);
  });

  it("save what the table shows as CSV, with the name it was given", async () => {
    await render({ exportFileName: "sales" });
    button("CSV").trigger("click");
    expect(saved.map((s) => s.name)).toEqual(["sales.csv"]);
    expect(await csvOf(saved[0])).toEqual({
      bom: true,
      text: [
        "quarter,Q1,Q2,Totals",
        "region,,,",
        "E,2,,2",
        "N,4,2,6",
        "S,1,2,3",
        "W,,1,1",
        "Totals,7,5,12",
        "",
      ].join("\r\n"),
    });
  });

  it("are named pivot unless told otherwise", async () => {
    await render();
    button("CSV").trigger("click");
    expect(saved[0].name).toBe("pivot.csv");
  });

  it("export only what the attribute filters leave", async () => {
    await render({ exclusions: { region: ["E", "W"] } });
    button("CSV").trigger("click");
    expect((await csvOf(saved[0])).text).toBe(
      ["quarter,Q1,Q2,Totals", "region,,,", "N,4,2,6", "S,1,2,3", "Totals,5,4,9", ""].join("\r\n"),
    );
  });

  it("export only what an expression leaves", async () => {
    await render({ expressions: { region: "in (N, S)" } });
    button("CSV").trigger("click");
    expect((await csvOf(saved[0])).text).toContain("Totals,5,4,9");
    expect((await csvOf(saved[0])).text).not.toContain("E,");
  });

  it("export only the rows that the Totals filter leaves, with their totals worked out again", async () => {
    await render({ rowTotalsExpression: ">= 3" }); // N has 6 and S has 3
    button("CSV").trigger("click");
    expect((await csvOf(saved[0])).text).toBe(
      ["quarter,Q1,Q2,Totals", "region,,,", "N,4,2,6", "S,1,2,3", "Totals,5,4,9", ""].join("\r\n"),
    );
  });

  it("export only the rows that a column filter leaves, and keep every column", async () => {
    await render({ columnExpressions: { Q1: ">= 3" } }); // only N has 3 or more in Q1
    button("CSV").trigger("click");
    expect((await csvOf(saved[0])).text).toBe(
      ["quarter,Q1,Q2,Totals", "region,,,", "N,4,2,6", "Totals,4,2,6", ""].join("\r\n"),
    );
  });

  it("export the rows in the order the table has them", async () => {
    await render({ rowOrder: "value_z_to_a" });
    button("CSV").trigger("click");
    const lines = (await csvOf(saved[0])).text.split("\r\n");
    expect(lines.slice(2, 6).map((l) => l[0])).toEqual(["N", "S", "E", "W"]);
  });

  it("export again after the table changes", async () => {
    await render();
    button("CSV").trigger("click");
    // move the quarter attribute out of the columns: the table is drawn again
    container.find(".pvtCols li").appendTo(container.find(".pvtUnused"));
    container.find("select.pvtRenderer").trigger("change");
    await vi.waitFor(() => expect(container.find("table.pvtTable th.pvtColLeaf")).toHaveLength(0));
    button("CSV").trigger("click");
    expect((await csvOf(saved[1])).text).toBe(
      ["region,Totals", "E,2", "N,6", "S,3", "W,1", "Totals,12", ""].join("\r\n"),
    );
  });

  it("leave out the totals when the table does", async () => {
    await render({ rendererOptions: { table: { rowTotals: false, colTotals: false } } });
    button("CSV").trigger("click");
    expect((await csvOf(saved[0])).text).toBe(
      ["quarter,Q1,Q2", "region,,", "E,2,", "N,4,2", "S,1,2", "W,,1", ""].join("\r\n"),
    );
  });

  it("export from a renderer that is not a table", async () => {
    await render({
      renderers: $.pivotUtilities.export_renderers,
      rendererName: "TSV Export",
    });
    button("CSV").trigger("click");
    expect((await csvOf(saved[0])).text).toContain("N,4,2,6");
  });

  it("use the words of the locale", async () => {
    await render({}, "fr");
    expect(button("CSV").attr("title")).toBe(
      "Télécharger le tableau tel qu'il est affiché, avec les filtres actuels: CSV",
    );
    button("CSV").trigger("click");
    const text = (await csvOf(saved[0])).text;
    expect(text.split("\r\n")[0]).toBe("quarter,Q1,Q2,Totaux");
    expect(text).toContain("Totaux,7,5,12");
  });

  it("never save text that a spreadsheet would run as a formula", async () => {
    container = $("<div>").appendTo(document.body);
    await new Promise<void>((resolve) =>
      container.pivotUI([{ who: '=HYPERLINK("http://example.invalid")', q: "a,b" }], {
        rows: ["who"],
        cols: ["q"],
        exportFormats: ["csv"],
        onRefresh: () => resolve(),
      }),
    );
    button("CSV").trigger("click");
    const text = (await csvOf(saved[0])).text;
    expect(text).toContain('"\'=HYPERLINK(""http://example.invalid"")"');
    expect(text).toContain('"a,b"');
  });

  it("are hidden while the controls are", async () => {
    await render({ showUI: false });
    expect(container.find(".pvtRendererControl").css("display")).toBe("none");
  });

  it("show the Excel one only while SheetJS is loaded, however late it was", async () => {
    await render();
    expect(button("CSV").prop("hidden")).toBe(false);
    expect(button("Excel").prop("hidden")).toBe(true);

    // loaded after the table was drawn: the next table shows the button
    const rows: { value?: unknown[][] } = {};
    window.XLSX = fakeXlsx(rows);
    container.find("select.pvtRenderer").trigger("change");
    await vi.waitFor(() => expect(button("Excel").prop("hidden")).toBe(false));

    button("Excel").trigger("click");
    expect(saved.map((s) => s.name)).toEqual(["pivot.xlsx"]);
    expect(rows.value).toEqual([
      ["quarter", "Q1", "Q2", "Totals"],
      ["region", null, null, null],
      ["E", 2, null, 2],
      ["N", 4, 2, 6],
      ["S", 1, 2, 3],
      ["W", null, 1, 1],
      ["Totals", 7, 5, 12],
    ]);
  });

  it("do not put anything about them in the saved state", async () => {
    await render({ storageKey: "export-test", exportFileName: "mine" });
    expect(localStorage.getItem("export-test")).toBeTruthy();
    expect(localStorage.getItem("export-test")).not.toMatch(/export|mine/i);
  });
});

describe("the buttons of pivotViewer", () => {
  let container: JQuery;
  const viewer = (opts: object = {}) => {
    container = $("<div>").appendTo(document.body);
    container.pivotViewer(data, {
      storageKey: "export-viewer-test",
      pivotUI: { rows: ["region"], cols: ["quarter"] },
      ...opts,
    });
  };
  afterEach(() => {
    container.remove();
    $(".pvtToggleUI").remove();
    document.title = "";
  });

  it("are on by default, and the file is named after the page", async () => {
    document.title = "My report";
    viewer();
    await vi.waitFor(() => expect(container.find("table.pvtTable")).toHaveLength(1));
    expect(container.find("button.pvtExportButton").map((_, b) => $(b).text())).toHaveLength(2);
    container
      .find("button.pvtExportButton")
      .filter((_, b) => $(b).text() === "CSV")
      .trigger("click");
    expect(saved[0].name).toBe("My report.csv");
  });

  it("can be switched off or given another name", async () => {
    viewer({ pivotUI: { exportFormats: [] } });
    await vi.waitFor(() => expect(container.find("table.pvtTable")).toHaveLength(1));
    expect(container.find(".pvtExport")).toHaveLength(0);
    container.remove();

    viewer({ pivotUI: { exportFileName: "data" } });
    await vi.waitFor(() => expect(container.find("table.pvtTable")).toHaveLength(1));
    container
      .find("button.pvtExportButton")
      .filter((_, b) => $(b).text() === "CSV")
      .trigger("click");
    expect(saved[0].name).toBe("data.csv");
  });
});
