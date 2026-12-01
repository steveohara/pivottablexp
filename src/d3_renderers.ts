/* eslint-disable @typescript-eslint/no-explicit-any */
import $ from "jquery";
import d3 from "d3";
import type { Key, RendererOptions, Value } from "./types";

interface TreeNode {
  name?: string;
  value?: Value;
  children?: TreeNode[];
}

/** Adds the value to the tree, as a leaf at the given path */
function addToTree(tree: TreeNode, path: Key, value: Value): void {
  if (path.length === 0) {
    tree.value = value;
    return;
  }
  tree.children ??= [];
  const x = path.shift();
  for (const child of tree.children) {
    if (child.name === x) {
      addToTree(child, path, value);
      return;
    }
  }
  const newChild: TreeNode = { name: x };
  addToTree(newChild, path, value);
  tree.children.push(newChild);
}

$.pivotUtilities.d3_renderers = {
  Treemap(pivotData, inputOpts?: RendererOptions) {
    const defaults = {
      localeStrings: {},
      d3: {
        width: () => ($(window).width() as number) / 1.4,
        height: () => ($(window).height() as number) / 1.4,
      },
    };

    const opts = $.extend(true, {}, defaults, inputOpts);

    const result = $("<div>").css({ width: "100%", height: "100%" });

    const tree: TreeNode = { name: "All", children: [] };
    for (const rowKey of pivotData.getRowKeys()) {
      const value = pivotData.getAggregator(rowKey, []).value();
      if (value != null) addToTree(tree, rowKey, value);
    }

    const color = d3.scale.category10();
    const width = opts.d3.width();
    const height = opts.d3.height();

    const treemap = d3.layout
      .treemap()
      .size([width, height])
      .sticky(true)
      .value((d: any) => d.size);

    d3.select(result[0])
      .append("div")
      .style("position", "relative")
      .style("width", width + "px")
      .style("height", height + "px")
      .datum(tree)
      .selectAll(".node")
      .data(treemap.padding([15, 0, 0, 0]).value((d: any) => d.value).nodes)
      .enter()
      .append("div")
      .attr("class", "node")
      .style("background", (d: any) => (d.children != null ? "lightgrey" : color(d.name)))
      .text((d: any) => d.name)
      .call(function (this: any) {
        this.style("left", (d: any) => d.x + "px")
          .style("top", (d: any) => d.y + "px")
          .style("width", (d: any) => Math.max(0, d.dx - 1) + "px")
          .style("height", (d: any) => Math.max(0, d.dy - 1) + "px");
      });

    return result;
  },
};
