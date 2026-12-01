declare module "jquery-ui/dist/jquery-ui.js";

/** The little of jsdom (which ships no types) that the tests use */
declare module "jsdom" {
  export class VirtualConsole {}
  export class JSDOM {
    constructor(html: string, options?: Record<string, unknown>);
    window: Window & typeof globalThis;
  }
  export function requestInterceptor(
    handler: (
      request: Request,
      context: { element: Element | null },
    ) => Response | Promise<Response> | void,
  ): unknown;
}
