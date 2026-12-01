import $ from "jquery";
import "./postprocess";
import { pivotTableRenderer } from "./table_renderer";
import type { Renderer } from "./types";

/** The built-in renderers, all of them draw the data as a table */
export const renderers: Record<string, Renderer> = {
  Table: (data, opts) => pivotTableRenderer(data, opts),
  "Table Barchart": (data, opts) => $(pivotTableRenderer(data, opts)).barchart(),
  Heatmap: (data, opts) => $(pivotTableRenderer(data, opts)).heatmap("heatmap", opts),
  "Row Heatmap": (data, opts) => $(pivotTableRenderer(data, opts)).heatmap("rowheatmap", opts),
  "Col Heatmap": (data, opts) => $(pivotTableRenderer(data, opts)).heatmap("colheatmap", opts),
};
