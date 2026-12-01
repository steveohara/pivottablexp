/*
 * The little that the renderers use of the chart libraries. They are loaded by the page
 * (browser globals c3, d3, Plotly and google) or by the module system, and are not bundled.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

declare module "c3" {
  const c3: {
    generate(config: Record<string, any>): unknown;
  };
  export default c3;
}

// d3 version 3, which is what the treemap renderer is written for
declare module "d3" {
  const d3: any;
  export default d3;
}

declare module "plotly.js" {
  const Plotly: {
    newPlot(
      root: HTMLElement,
      data: Record<string, any>[],
      layout?: Record<string, any>,
      config?: Record<string, any>,
    ): unknown;
  };
  export default Plotly;
}

/** Google Charts, loaded by the page */
declare const google: any;

/** The File System Access API, which is not in the standard DOM typings yet */
interface SaveFileHandle {
  createWritable(): Promise<{
    write(data: string): Promise<void>;
    close(): Promise<void>;
  }>;
}

interface Window {
  showSaveFilePicker?(options?: {
    suggestedName?: string;
    types?: { description?: string; accept: Record<string, string[]> }[];
  }): Promise<SaveFileHandle>;
}
