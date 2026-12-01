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
// the box stays in the list of unused attributes when its attribute is dragged to the rows or columns
const boxOf = (attr: string) =>
  container.find(".pvtFilterBox").filter((_, box) => $(box).attr("aria-label") === attr);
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

  it("with too many values to list, there is no list but Escape still closes it", async () => {
    await setup({ menuLimit: 3 });
    key(trigger("n")[0], "Enter");
    expect(boxOf("n").find("input.pvtFilter")).toHaveLength(0);
    expect(boxOf("n").find("button")).toHaveLength(2); // Apply and Cancel, for the expression
    expect(document.activeElement).toBe(boxOf("n").find("input.pvtExpression")[0]);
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

describe("filtering by expression", () => {
  const rows = () =>
    container
      .find("th.pvtRowLabel")
      .map((_, el) => $(el).text())
      .get();
  const expression = (attr: string) => boxOf(attr).find("input.pvtExpression");
  const type = (attr: string, text: string) => expression(attr).val(text).trigger("input");
  const applyButton = (attr: string) => boxOf(attr).find("button").filter((_, b) => $(b).text() === "Apply"); // prettier-ignore
  const filtered = (attr: string) => trigger(attr).closest("li").hasClass("pvtFilteredAttribute");

  /** Types an expression into the box of the attribute and applies it with the button */
  async function applyExpression(
    attr: string,
    text: string,
    refreshes: PivotUIOptions[],
    expected = refreshes.length + 1,
  ) {
    trigger(attr).trigger("click");
    type(attr, text);
    applyButton(attr).trigger("click");
    await vi.waitFor(() => expect(refreshes).toHaveLength(expected));
  }

  it("has a labelled expression box in every filter box, with no error showing", async () => {
    await setup();
    for (const attr of ["n", "colour", "shape"]) {
      const input = expression(attr);
      expect(input).toHaveLength(1);
      expect(input.attr("aria-label")).toBe(`Expression: ${attr}`);
      expect(input.attr("placeholder")).toBe("e.g. >= 30 and < 50");
      expect(boxOf(attr).find(".pvtExpressionLabel").text()).toBe("Expression");
      expect(boxOf(attr).find(".pvtExpressionError").attr("role")).toBe("alert");
      expect(boxOf(attr).find(".pvtExpressionError").text()).toBe("");
    }
  });

  it("filters the table with an expression, and marks the attribute as filtered", async () => {
    const refreshes = await setup({ rows: ["n"] });
    expect(rows()).toEqual(["1", "2", "3", "4", "5", "6", "7", "8"]);
    await applyExpression("n", ">= 3 and < 6", refreshes);
    expect(rows()).toEqual(["3", "4", "5"]);
    expect(isOpen("n")).toBe(false);
    expect(filtered("n")).toBe(true);
    expect(refreshes[1].expressions).toEqual({ n: ">= 3 and < 6" });
    expect(refreshes[1].exclusions).toEqual({}); // the ticked values were not touched
  });

  it("ignores the ticked values while there is an expression, and uses them again when it is cleared", async () => {
    const refreshes = await setup({ rows: ["n"] });
    trigger("n").trigger("click");
    boxOf("n").find("input.pvtFilter").first().prop("checked", false).trigger("change"); // not 1
    applyButton("n").trigger("click");
    await vi.waitFor(() => expect(refreshes).toHaveLength(2));
    expect(rows()).toEqual(["2", "3", "4", "5", "6", "7", "8"]);

    await applyExpression("n", "< 3", refreshes);
    expect(rows()).toEqual(["1", "2"]); // 1 is back: the expression decides
    expect(refreshes[2].exclusions).toEqual({ n: ["1"] }); // and the tick is still remembered

    await applyExpression("n", "", refreshes);
    expect(rows()).toEqual(["2", "3", "4", "5", "6", "7", "8"]);
  });

  it("applies with Enter in the expression box", async () => {
    const refreshes = await setup({ rows: ["colour"] });
    trigger("colour").trigger("click");
    type("colour", "contains re");
    expect(key(expression("colour")[0], "Enter").defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(refreshes).toHaveLength(2));
    expect(rows()).toEqual(["green", "red"]);
    expect(isOpen("colour")).toBe(false);
  });

  it("filters an attribute that has too many values to list", async () => {
    const refreshes = await setup({ menuLimit: 3, rows: ["n"] });
    await applyExpression("n", "> 6", refreshes);
    expect(rows()).toEqual(["7", "8"]);
    expect(filtered("n")).toBe(true);
  });

  it("filters by an attribute that is not shown, when the expression is given as an option", async () => {
    await setup({ rows: ["n"], hiddenFromDragDrop: ["shape"], expressions: { shape: "= circle" } });
    expect(rows()).toEqual(["1", "3", "5", "7"]);
  });

  it("starts with the expressions of the options, shown in the box, and the attribute marked", async () => {
    const refreshes = await setup({ rows: ["n"], expressions: { n: "<= 2" } });
    expect(rows()).toEqual(["1", "2"]);
    expect(filtered("n")).toBe(true);
    expect(filtered("colour")).toBe(false);
    expect(expression("n").val()).toBe("<= 2");
    expect(refreshes[0].expressions).toEqual({ n: "<= 2" });
  });

  it("clears the filter when the box is emptied", async () => {
    const refreshes = await setup({ rows: ["n"], expressions: { n: "<= 2" } });
    await applyExpression("n", "  ", refreshes);
    expect(rows()).toHaveLength(8);
    expect(filtered("n")).toBe(false);
    expect(refreshes[1].expressions).toEqual({});
  });

  it("says what is wrong, stays open, and applies nothing, until it is put right", async () => {
    const refreshes = await setup({ rows: ["n"] });
    trigger("n").trigger("click");
    type("n", "> ");
    applyButton("n").trigger("click");
    const error = boxOf("n").find(".pvtExpressionError");
    expect(error.text()).toBe('Expected a value after ">" but found nothing at the end');
    expect(expression("n").attr("aria-invalid")).toBe("true");
    expect(document.activeElement).toBe(expression("n")[0]);
    expect(isOpen("n")).toBe(true);
    expect(refreshes).toHaveLength(1);
    expect(filtered("n")).toBe(false);

    type("n", "> 6"); // typing again takes the message away
    expect(error.text()).toBe("");
    expect(expression("n").attr("aria-invalid")).toBeUndefined();
    key(expression("n")[0], "Enter");
    await vi.waitFor(() => expect(refreshes).toHaveLength(2));
    expect(rows()).toEqual(["7", "8"]);
  });

  it("drops what was typed but not applied when the box is cancelled or Escape is pressed", async () => {
    const refreshes = await setup({ expressions: { n: "> 6" } });
    trigger("n").trigger("click");
    type("n", "< 2");
    boxOf("n").find("button").last().trigger("click"); // Cancel
    expect(isOpen("n")).toBe(false);
    expect(expression("n").val()).toBe("> 6");

    trigger("n").trigger("click");
    type("n", "oops (");
    applyButton("n").trigger("click");
    expect(boxOf("n").find(".pvtExpressionError").text()).not.toBe("");
    key(document.body, "Escape");
    expect(expression("n").val()).toBe("> 6");
    expect(boxOf("n").find(".pvtExpressionError").text()).toBe("");
    expect(refreshes).toHaveLength(1);
  });

  it("does not refresh when nothing changed", async () => {
    const refreshes = await setup({ expressions: { n: "> 6" } });
    trigger("n").trigger("click");
    applyButton("n").trigger("click");
    expect(isOpen("n")).toBe(false);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(refreshes).toHaveLength(1);
  });

  it("ignores an expression that cannot be read, or is for an attribute the data lacks", async () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      const refreshes = await setup({
        rows: ["n"],
        expressions: { n: "> (", ghost: "> 1", constructor: "> 1", colour: 5 as unknown as string },
      });
      expect(rows()).toHaveLength(8);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error.mock.calls[0][0]).toContain('"n"');
      expect(refreshes[0].expressions).toEqual({});
      expect(filtered("n")).toBe(false);
    } finally {
      error.mockRestore();
    }
  });

  it("is kept in the saved state and comes back with it", async () => {
    const storageKey = "pvt-expression-test";
    const refreshes = await setup({ rows: ["n"], storageKey });
    await applyExpression("n", "> 6", refreshes);
    expect(JSON.parse(localStorage.getItem(storageKey) as string).expressions).toEqual({
      n: "> 6",
    });

    container.remove();
    await setup({ rows: ["n"], storageKey });
    expect(rows()).toEqual(["7", "8"]);
    expect(filtered("n")).toBe(true);
  });

  it("keeps the expressions when the interface is drawn again", async () => {
    const refreshes = await setup({ rows: ["n"] });
    await applyExpression("n", "> 6", refreshes);
    container.pivotUI(data, { rows: ["n"] }); // a second call keeps the options of the first
    await vi.waitFor(() => expect(refreshes).toHaveLength(3));
    expect(rows()).toEqual(["7", "8"]);
  });

  it("does not mistake the text boxes for checkboxes when Select All or Select None is used", async () => {
    const refreshes = await setup();
    // jsdom has no layout, so nothing counts as visible, which the two buttons look for
    const visible = vi
      .spyOn(HTMLElement.prototype, "getClientRects")
      .mockReturnValue([{}] as unknown as DOMRectList);
    trigger("n").trigger("click");
    type("n", "> 2");
    const buttons = boxOf("n").find("button");
    buttons.filter((_, b) => $(b).text() === "Select None").trigger("click");
    expect(boxOf("n").find("input[type=text].changed")).toHaveLength(0);
    expect(boxOf("n").find("input.pvtFilter.changed")).toHaveLength(8);
    buttons.filter((_, b) => $(b).text() === "Select All").trigger("click");
    expect(boxOf("n").find("input.changed")).toHaveLength(0);
    expect(
      boxOf("n")
        .find("input[type=text]")
        .filter((_, i) => (i as HTMLInputElement).checked),
    ).toHaveLength(0);
    visible.mockRestore();
    applyButton("n").trigger("click");
    await vi.waitFor(() => expect(refreshes).toHaveLength(2));
  });
});

describe("where the filter box opens", () => {
  // jsdom has no layout, so the places are made up. What matters is which of them the box uses.
  const place = (el: Element, left: number, top: number) => {
    const rect = { left, top, right: left, bottom: top, x: left, y: top, width: 0, height: 0 };
    vi.spyOn(el, "getClientRects").mockReturnValue([rect] as unknown as DOMRectList); // jQuery asks first
    vi.spyOn(el, "getBoundingClientRect").mockReturnValue(rect as DOMRect);
  };

  it("sits just below and to the right of the arrow, measured on the page, not from its table cell", async () => {
    await setup();
    const arrow = trigger("n");
    place(arrow[0], 300, 200);
    // jQuery before 4 measures position() from the (static) table cell the arrow is in. The tests run
    // on jQuery 4, which does not, so this guards the sums; the older versions are checked in a browser.
    place(arrow.closest("td")[0], 40, 30);
    arrow.trigger("click");
    expect(boxOf("n")[0].style.left).toBe("310px");
    expect(boxOf("n")[0].style.top).toBe("210px");
  });

  it("allows for a positioned container, whose corner is where the box is measured from", async () => {
    await setup();
    const box = boxOf("n");
    const wrapper = $("<div>").css({ position: "relative", border: "2px solid black" });
    container.append(wrapper);
    place(wrapper[0], 100, 50);
    // jsdom has no offsetParent, so the container is declared as the box's offset parent
    Object.defineProperty(box[0], "offsetParent", { get: () => wrapper[0] });
    place(trigger("n")[0], 300, 200);
    trigger("n").trigger("click");
    // 300 - (100 + 2 border) + 10, 200 - (50 + 2 border) + 10
    expect(box[0].style.left).toBe("208px");
    expect(box[0].style.top).toBe("158px");
  });
});

describe("the selection while there is an expression", () => {
  const selectionControls = (attr: string) =>
    boxOf(attr).find("input.pvtFilter, input.pvtSearch, button.pvtSelectionButton");
  const disabled = (attr: string) => selectionControls(attr).filter(":disabled").length;
  const expressionBox = (attr: string) => boxOf(attr).find("input.pvtExpression");
  const type = (attr: string, text: string) => expressionBox(attr).val(text).trigger("input");
  const apply = (attr: string) =>
    boxOf(attr)
      .find("button")
      .filter((_, b) => $(b).text() === "Apply")
      .trigger("click");

  it("switches the list, the search and Select All and None off as soon as something is typed, and on again when it is erased", async () => {
    await setup();
    trigger("n").trigger("click");
    // 8 ticks, the search box and the two buttons
    expect(selectionControls("n")).toHaveLength(11);
    expect(disabled("n")).toBe(0);
    type("n", ">");
    expect(disabled("n")).toBe(11);
    expect(boxOf("n").hasClass("pvtSelectionOff")).toBe(true);
    expect(expressionBox("n").prop("disabled")).toBe(false);
    expect(boxOf("n").find("button:disabled").length).toBe(2); // Select All and Select None only
    type("n", "   ");
    expect(disabled("n")).toBe(0);
    expect(boxOf("n").hasClass("pvtSelectionOff")).toBe(false);
  });

  it("only changes the attribute it was typed for", async () => {
    await setup();
    trigger("n").trigger("click");
    trigger("colour").trigger("click");
    type("n", "> 2");
    expect(disabled("n")).toBe(11);
    expect(disabled("colour")).toBe(0);
  });

  it("starts switched off for an attribute that has an expression, and on for the others", async () => {
    await setup({ expressions: { n: "> 2" } });
    expect(disabled("n")).toBe(11);
    expect(disabled("colour")).toBe(0);
  });

  it("goes back to match the applied expression when what was typed is cancelled", async () => {
    await setup();
    trigger("n").trigger("click");
    type("n", "> 2");
    expect(disabled("n")).toBe(11);
    key(document.body, "Escape");
    expect(disabled("n")).toBe(0);

    // the other way round: an applied expression that is erased and then cancelled is still there
    await setup({ expressions: { colour: "= red" } });
    trigger("colour").trigger("click");
    expect(disabled("colour")).toBe(3); // three ticks, no search box for so few values
    type("colour", "");
    expect(disabled("colour")).toBe(0);
    key(document.body, "Escape");
    expect(expressionBox("colour").val()).toBe("= red");
    expect(disabled("colour")).toBe(3);
  });

  it("stays switched off after the expression is applied, and on after it is cleared", async () => {
    const refreshes = await setup();
    trigger("n").trigger("click");
    type("n", "> 2");
    apply("n");
    await vi.waitFor(() => expect(refreshes).toHaveLength(2));
    expect(disabled("n")).toBe(11);
    trigger("n").trigger("click");
    type("n", "");
    apply("n");
    await vi.waitFor(() => expect(refreshes).toHaveLength(3));
    expect(disabled("n")).toBe(0);
  });

  it("opens with the focus on the expression box when the list is switched off", async () => {
    await setup({ expressions: { n: "> 2" } });
    key(trigger("n")[0], "Enter");
    expect(document.activeElement).toBe(expressionBox("n")[0]);
  });
});

describe("clicking outside the filter box", () => {
  /** What the browser sends first when something is pressed with a mouse, a pen or a finger */
  function press(target: Element | Document, button = 0) {
    const event = new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button });
    target.dispatchEvent(event);
    return event;
  }
  const outside = () => $("<p>outside</p>").appendTo(document.body)[0];

  it("closes the box and undoes what was not applied, like Escape", async () => {
    const refreshes = await setup();
    trigger("n").trigger("click");
    const first = boxOf("n").find("input.pvtFilter").first();
    first.prop("checked", false).trigger("change");
    boxOf("n").find("input.pvtExpression").val("> 3").trigger("input");

    const elsewhere = outside();
    press(elsewhere);
    elsewhere.remove();
    expect(isOpen("n")).toBe(false);
    expect(trigger("n").attr("aria-expanded")).toBe("false");
    expect(first.prop("checked")).toBe(true);
    expect(boxOf("n").find("input.pvtExpression").val()).toBe("");
    expect(first.prop("disabled")).toBe(false);
    expect(refreshes).toHaveLength(1); // nothing was applied
  });

  it("works for a press on the table, the page and the document itself", async () => {
    await setup();
    for (const target of [
      container.find("table.pvtUi")[0],
      document.body,
      document.documentElement,
    ]) {
      trigger("n").trigger("click");
      press(target);
      expect(isOpen("n")).toBe(false);
    }
  });

  it("leaves the box open for a press anywhere inside it", async () => {
    await setup();
    trigger("n").trigger("click");
    const box = boxOf("n");
    for (const inside of [
      box[0],
      box.find("h4")[0],
      box.find("input.pvtFilter")[0],
      box.find("input.pvtExpression")[0],
      box.find("button")[0],
      box.find(".pvtCheckContainer")[0],
    ]) {
      press(inside);
      expect(isOpen("n")).toBe(true);
    }
  });

  it("leaves the box open for a press on its own arrow (the click that follows keeps it open)", async () => {
    await setup();
    trigger("n").trigger("click");
    press(trigger("n")[0]);
    expect(isOpen("n")).toBe(true);
    trigger("n").trigger("click");
    expect(isOpen("n")).toBe(true);
  });

  it("closes the first box when another arrow is pressed, and the second opens", async () => {
    await setup();
    trigger("n").trigger("click");
    press(trigger("colour")[0]);
    trigger("colour").trigger("click");
    expect(isOpen("n")).toBe(false);
    expect(isOpen("colour")).toBe(true);
  });

  it("closes every open box, except the one that was pressed", async () => {
    await setup();
    trigger("n").trigger("click");
    trigger("colour").trigger("click");
    trigger("shape").trigger("click");
    press(boxOf("colour")[0]);
    expect(isOpen("n")).toBe(false);
    expect(isOpen("colour")).toBe(true);
    expect(isOpen("shape")).toBe(false);
    const elsewhere = outside();
    press(elsewhere);
    elsewhere.remove();
    expect(isOpen("colour")).toBe(false);
  });

  it("ignores the right and middle buttons", async () => {
    await setup();
    trigger("n").trigger("click");
    press(document.body, 2);
    press(document.body, 1);
    expect(isOpen("n")).toBe(true);
  });

  it("does not pull the focus back to the arrow, since the press has put it somewhere else", async () => {
    await setup();
    key(trigger("n")[0], "Enter"); // the focus is in the box
    const elsewhere = $("<input>").appendTo(document.body)[0];
    press(elsewhere);
    elsewhere.focus(); // what the browser does next
    expect(isOpen("n")).toBe(false);
    expect(document.activeElement).toBe(elsewhere);
    elsewhere.remove();
  });

  it("does not stop the press from doing what it would have done", async () => {
    await setup();
    trigger("n").trigger("click");
    const event = press(document.body);
    expect(event.defaultPrevented).toBe(false);
  });

  it("does nothing when no box is open, or when its interface was replaced", async () => {
    await setup();
    expect(() => press(document.body)).not.toThrow();
    trigger("n").trigger("click");
    container.empty();
    expect(() => press(document.body)).not.toThrow();
  });

  it("drops only what was typed, and keeps an expression that was applied", async () => {
    const refreshes = await setup({ expressions: { n: "> 6" } });
    trigger("n").trigger("click");
    boxOf("n").find("input.pvtExpression").val("< 2").trigger("input");
    press(document.body);
    expect(boxOf("n").find("input.pvtExpression").val()).toBe("> 6"); // the applied one stays
    expect(trigger("n").closest("li").hasClass("pvtFilteredAttribute")).toBe(true);
    expect(refreshes).toHaveLength(1);
  });
});
