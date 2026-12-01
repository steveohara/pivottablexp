import $ from "jquery";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import "../src/pivot";
import type { PivotUIOptions } from "../src/types";
import { refreshed } from "./helpers";

/*
 * The filter box is the library's one popup. It closes with Escape (cancelling what was not applied),
 * applies with Enter, and can be opened and operated from the keyboard.
 */

const data = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({
  n,
  colour: ["red", "green", "blue"][n % 3],
  shape: n % 2 ? "circle" : "square",
}));

let container: JQuery;

async function setup(opts: PivotUIOptions = {}) {
  container = $("<div>").appendTo(document.body);
  const refreshes: PivotUIOptions[] = [];
  await refreshed((onRefresh) =>
    container.pivotUI(data, {
      ...opts,
      onRefresh: (config) => {
        refreshes.push(config);
        onRefresh();
      },
    }),
  );
  return refreshes;
}

const trigger = (attr: string) =>
  container
    .find(".pvtAttr")
    .filter((_, el) => $(el).data("attrName") === attr)
    .find(".pvtTriangle");
const boxOf = (attr: string) => trigger(attr).closest("li").next(".pvtFilterBox");
const isOpen = (attr: string) => boxOf(attr).css("display") !== "none";

function key(target: Element | Document, name: string) {
  const event = new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true });
  target.dispatchEvent(event);
  return event;
}

beforeEach(() => localStorage.clear());
afterEach(() => container.remove());

describe("the filter box and the keyboard", () => {
  it("opens with a click, and the box takes the focus so Escape works without a keyboard", async () => {
    await setup();
    trigger("n").trigger("click");
    expect(isOpen("n")).toBe(true);
    expect(trigger("n").attr("aria-expanded")).toBe("true");
    expect(document.activeElement).toBe(boxOf("n")[0]);
  });

  it("is a real control: reachable, labelled and a dialog", async () => {
    await setup();
    expect(trigger("n").attr("role")).toBe("button");
    expect(trigger("n").attr("tabindex")).toBe("0");
    expect(trigger("n").attr("aria-haspopup")).toBe("dialog");
    expect(trigger("n").attr("aria-label")).toBe("Filter values: n");
    expect(boxOf("n").attr("role")).toBe("dialog");
    expect(boxOf("n").attr("aria-label")).toBe("n");
  });

  it("opens with Enter or Space, puts the focus in the search box, and ignores other keys", async () => {
    await setup();
    key(trigger("n")[0], "a");
    expect(isOpen("n")).toBe(false);
    key(trigger("n")[0], "Enter");
    expect(isOpen("n")).toBe(true);
    expect(document.activeElement).toBe(boxOf("n").find("input.pvtSearch")[0]);
    key(boxOf("n").find("input.pvtSearch")[0], "Escape");
    key(trigger("n")[0], " ");
    expect(isOpen("n")).toBe(true);
  });

  it("focuses the first checkbox when there is no search box", async () => {
    await setup();
    key(trigger("colour")[0], "Enter"); // three values: no search box
    expect(boxOf("colour").find("input.pvtSearch")).toHaveLength(0);
    expect(document.activeElement).toBe(boxOf("colour").find("input.pvtFilter")[0]);
  });

  it("closes with Escape, and undoes what was not applied", async () => {
    const refreshes = await setup();
    trigger("n").trigger("click");
    const first = boxOf("n").find("input.pvtFilter").first();
    first.prop("checked", false).trigger("change");
    expect(first.hasClass("changed")).toBe(true);

    const event = key(document.body, "Escape");
    expect(event.defaultPrevented).toBe(true);
    expect(isOpen("n")).toBe(false);
    expect(trigger("n").attr("aria-expanded")).toBe("false");
    expect(first.prop("checked")).toBe(true);
    expect(first.hasClass("changed")).toBe(false);
    expect(refreshes).toHaveLength(1); // nothing was applied
  });

  it("closes with Escape from inside the box, and gives the focus back to the arrow", async () => {
    await setup();
    key(trigger("n")[0], "Enter");
    key(document.activeElement as Element, "Escape");
    expect(isOpen("n")).toBe(false);
    expect(document.activeElement).toBe(trigger("n")[0]);
  });

  it("does not steal the focus when it closes while the person is elsewhere", async () => {
    await setup();
    trigger("n").trigger("click");
    const elsewhere = $("<input>").appendTo(document.body)[0];
    elsewhere.focus();
    key(elsewhere, "Escape");
    expect(isOpen("n")).toBe(false);
    expect(document.activeElement).toBe(elsewhere);
    elsewhere.remove();
  });

  it("applies with Enter in the search box or on a checkbox", async () => {
    const refreshes = await setup();
    key(trigger("n")[0], "Enter");
    boxOf("n").find("input.pvtFilter").first().prop("checked", false).trigger("change");
    key(boxOf("n").find("input.pvtSearch")[0], "Enter");

    expect(isOpen("n")).toBe(false);
    await vi.waitFor(() => expect(refreshes).toHaveLength(2));
    expect(refreshes[1].exclusions).toEqual({ n: ["1"] });
    expect(trigger("n").closest("li").hasClass("pvtFilteredAttribute")).toBe(true);
  });

  it("leaves Enter on a button to that button", async () => {
    await setup();
    trigger("n").trigger("click");
    boxOf("n").find("input.pvtFilter").first().prop("checked", false).trigger("change");
    const cancel = boxOf("n").find("button").last()[0];
    key(cancel, "Enter");
    expect(isOpen("n")).toBe(true); // the key did not apply or close by itself
  });

  it("closes the newest of several open boxes first", async () => {
    await setup();
    trigger("n").trigger("click");
    trigger("colour").trigger("click");
    key(document.body, "Escape");
    expect(isOpen("colour")).toBe(false);
    expect(isOpen("n")).toBe(true);
    key(document.body, "Escape");
    expect(isOpen("n")).toBe(false);
  });

  it("does nothing when no box is open, and leaves other handlers' Escape alone", async () => {
    await setup();
    const event = key(document.body, "Escape");
    expect(event.defaultPrevented).toBe(false);
  });

  it("with too many values to list, Escape closes it and Enter does nothing", async () => {
    await setup({ menuLimit: 3 });
    key(trigger("n")[0], "Enter");
    expect(boxOf("n").find("button")).toHaveLength(1); // only Cancel
    expect(key(boxOf("n").find("button")[0], "Enter").defaultPrevented).toBe(false);
    key(document.body, "Escape");
    expect(isOpen("n")).toBe(false);
  });

  it("forgets a box whose interface was replaced", async () => {
    await setup();
    trigger("n").trigger("click");
    container.empty();
    expect(() => key(document.body, "Escape")).not.toThrow();
  });
});
