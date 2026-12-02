/*
 * The list of examples: the single source for the gallery, the landing page, the titles of the
 * pages and the previous/next links. The order is a suggested path from the simplest example up.
 * It is plain JSON so that scripts and tests can read it too.
 *
 *   id        the file name without .html
 *   title     the heading of the page
 *   summary   one or two sentences on what it shows (plain text)
 *   category  one of the "categories" below
 *   uses      the libraries the page needs besides jQuery, jQuery UI and PivotTableXP
 *   featured  shown on the landing page
 *   isNew     not in the original PivotTable.js
 *   thumbFrom use another example's thumbnail (for pages that start empty)
 *   surface   "light" keeps the demo card light in the dark theme (charts that draw on white)
 */
window.PIVOT_SITE = {
  "categories": [
    { "id": "showcase", "name": "Showcase", "blurb": "The full experience" },
    { "id": "basics", "name": "Basics", "blurb": "Start here" },
    { "id": "data", "name": "Data sources", "blurb": "Arrays, functions, tables and CSV" },
    { "id": "customising", "name": "Customising", "blurb": "Aggregators, sorting and derived attributes" },
    { "id": "state", "name": "Saving state", "blurb": "Remember and restore a view" },
    { "id": "renderers", "name": "Renderers", "blurb": "Charts, treemaps and export" },
    { "id": "localisation", "name": "Localisation", "blurb": "Translated interfaces" },
    { "id": "tools", "name": "Tools", "blurb": "Benchmarks" }
  ],
  "examples": [
    {
      "id": "simple",
      "title": "pivot(): the smallest example",
      "summary": "Two records, one row field and one column field. The result is a table of counts.",
      "category": "basics",
      "uses": []
    },
    {
      "id": "simple_agg",
      "title": "pivot() with a sum",
      "summary": "Sum a value instead of counting records, and format the result as whole numbers.",
      "category": "basics",
      "uses": []
    },
    {
      "id": "simple_function",
      "title": "pivot() fed by a function",
      "summary": "Give pivot() a function that hands over one record at a time, so data can come from anywhere.",
      "category": "data",
      "uses": []
    },
    {
      "id": "mps_rename",
      "title": "Rename fields with a function",
      "summary": "Use a function as the input to rename fields as the records go in: age, name and province become a, b and c.",
      "category": "data",
      "uses": ["jQuery UI"]
    },
    {
      "id": "simple_ui",
      "title": "pivotUI(): the drag and drop interface",
      "summary": "The same two records, now with the interface around them. Drag fields between the areas.",
      "category": "basics",
      "uses": ["jQuery UI"],
      "featured": true
    },
    {
      "id": "simple_ui_from_table",
      "title": "Data from an HTML table",
      "summary": "Read the records straight from a table that is already on the page.",
      "category": "data",
      "uses": ["jQuery UI"]
    },
    {
      "id": "mps_csv",
      "title": "Data from a CSV file",
      "summary": "Load a CSV file with PapaParse and explore it. The data is the Canadian Parliament in 2012.",
      "category": "data",
      "uses": ["jQuery UI", "PapaParse"]
    },
    {
      "id": "mps",
      "title": "Derived attributes",
      "summary": "Add fields that are not in the data, such as an age bin and a score, by giving the table functions.",
      "category": "customising",
      "uses": ["jQuery UI"]
    },
    {
      "id": "mps_agg",
      "title": "Custom aggregators and sort order",
      "summary": "Define your own summaries (number of MPs, average age) and sort provinces and ages your way.",
      "category": "customising",
      "uses": ["jQuery UI"]
    },
    {
      "id": "mps_prepop",
      "title": "Prepopulated, with a click callback",
      "summary": "Start with fields, an aggregator and a heatmap already chosen, and react when someone clicks a cell.",
      "category": "customising",
      "uses": ["jQuery UI"],
      "featured": true
    },
    {
      "id": "expressions",
      "title": "Filter with an expression",
      "summary": "Type a test such as >= 30 and < 50 in a filter box, instead of ticking values, hide the rows whose total fails a test, or filter the rows by the values in a column.",
      "category": "customising",
      "uses": ["jQuery UI"],
      "isNew": true
    },
    {
      "id": "mps_fr",
      "title": "French interface",
      "summary": "Switch the interface language by loading a translation file and passing a locale.",
      "category": "localisation",
      "uses": ["jQuery UI"]
    },
    {
      "id": "c3",
      "title": "C3 charts",
      "summary": "Turn the table into line, bar, stacked and area charts with the C3 renderers.",
      "category": "renderers",
      "uses": ["jQuery UI", "C3", "D3"],
      "featured": true
    },
    {
      "id": "plotly",
      "surface": "light",
      "title": "Plotly charts",
      "summary": "The same data drawn with Plotly, including horizontal and stacked bar charts.",
      "category": "renderers",
      "uses": ["jQuery UI", "Plotly"]
    },
    {
      "id": "d3",
      "title": "D3 treemap",
      "summary": "Show a hierarchy of province and party as a treemap.",
      "category": "renderers",
      "uses": ["jQuery UI", "D3"]
    },
    {
      "id": "gchart",
      "surface": "light",
      "title": "Google Charts",
      "summary": "Use the Google Charts renderers, with derived attributes for the axes.",
      "category": "renderers",
      "uses": ["jQuery UI", "Google Charts"]
    },
    {
      "id": "scatter",
      "title": "Scatter chart from CSV",
      "summary": "Plot the iris measurements as a C3 scatter chart, straight from a CSV file.",
      "category": "renderers",
      "uses": ["C3", "D3", "PapaParse"]
    },
    {
      "id": "mps_export",
      "title": "TSV export",
      "summary": "Render the table as tab separated text that can be pasted straight into a spreadsheet.",
      "category": "renderers",
      "uses": ["jQuery UI"]
    },
    {
      "id": "export",
      "title": "Download as CSV or Excel",
      "summary": "Buttons under the renderer menu save the table as it is shown, with its filters, as a CSV file or, with SheetJS loaded, an Excel workbook.",
      "category": "renderers",
      "uses": ["jQuery UI", "SheetJS"],
      "isNew": true
    },
    {
      "id": "save_restore",
      "title": "Save and restore in a cookie",
      "summary": "Store the whole configuration, then bring it back by passing it to pivotUI() with overwrite on.",
      "category": "state",
      "uses": ["jQuery UI", "jQuery Cookie"]
    },
    {
      "id": "text_config",
      "title": "A configuration saved as text",
      "summary": "Rebuild the interface from a JSON string, merged with the functions that cannot be serialised.",
      "category": "state",
      "uses": ["jQuery UI"]
    },
    {
      "id": "onrefresh",
      "title": "Watch the configuration change",
      "summary": "The onRefresh callback receives the configuration on every change, shown live beside the table.",
      "category": "state",
      "uses": ["jQuery UI"]
    },
    {
      "id": "viewer",
      "title": "Pivot viewer",
      "summary": "Remembers how you left the table, saves a copy of the page with your view inside, and fits the window.",
      "category": "state",
      "uses": ["jQuery UI"],
      "featured": true,
      "isNew": true
    },
    {
      "id": "fully_loaded",
      "title": "Everything loaded",
      "summary": "Every renderer in one page, and it works on touch screens too.",
      "category": "showcase",
      "uses": ["jQuery UI", "C3", "D3", "Touch Punch"],
      "featured": true
    },
    {
      "id": "montreal_2014",
      "title": "Montreal weather, 2014",
      "summary": "Dates, custom sort orders, temperature aggregators and a heatmap with its own colour scale.",
      "category": "showcase",
      "uses": ["jQuery UI", "C3", "D3", "PapaParse"],
      "featured": true
    },
    {
      "id": "local",
      "thumbFrom": "mps_csv",
      "title": "Bring your own CSV",
      "summary": "Drop a CSV file on the page, or paste text. Everything stays in your browser.",
      "category": "showcase",
      "uses": ["jQuery UI", "C3", "D3", "PapaParse"]
    },
    {
      "id": "rcsvs",
      "thumbFrom": "fully_loaded",
      "title": "700+ R datasets",
      "summary": "Pick any of the datasets that ship with R and explore it straight away.",
      "category": "showcase",
      "uses": ["jQuery UI", "C3", "D3", "PapaParse", "Chosen"]
    },
    {
      "id": "perf",
      "title": "Benchmark",
      "summary": "Times how long the data model takes to build several different tables from the same records.",
      "category": "tools",
      "uses": ["Benchmark.js"]
    }
  ]
};
