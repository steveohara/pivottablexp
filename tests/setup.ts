import $ from "jquery";

// jQuery UI's browser build expects jQuery to be a global, like it is in a page
Object.assign(globalThis, { jQuery: $, $ });
await import("jquery-ui/dist/jquery-ui.js");
