import { describe, expect, it } from "vitest";
import { ExpressionError, parseExpression } from "../src/expression";
import { sortAs } from "../src/utils";

/** The values of `values` that the expression lets through */
function pass(expression: string, values: unknown[], sorter?: (a: unknown, b: unknown) => number) {
  const test = parseExpression(expression, sorter);
  if (!test) throw new Error("expected a test");
  return values.filter((v) => test(v));
}

describe("parseExpression: what it reads", () => {
  it("returns null for empty text, so there is nothing to filter", () => {
    expect(parseExpression("")).toBeNull();
    expect(parseExpression("   ")).toBeNull();
  });

  it("compares numbers as numbers, including numbers held in text", () => {
    const values = [9, 10, "11", 100, "abc", null];
    expect(pass("> 10", values)).toEqual(["11", 100]);
    expect(pass(">= 10", values)).toEqual([10, "11", 100]);
    expect(pass("< 10", values)).toEqual([9]);
    expect(pass("<= 10", values)).toEqual([9, 10]);
    expect(pass("= 10", values)).toEqual([10]);
    expect(pass("== 10.0", values)).toEqual([10]);
    expect(pass("!= 10", values)).toEqual([9, "11", 100, "abc", null]);
    expect(pass("<> 10", values)).toEqual([9, "11", 100, "abc", null]);
  });

  it("allows a space or none between the operator and the value, and negative and decimal numbers", () => {
    expect(pass(">=-1.5", [-2, -1.5, 0])).toEqual([-1.5, 0]);
    expect(pass(">  -1.5", [-2, -1.5, 0])).toEqual([0]);
  });

  it("combines tests with and, or and not, with and before or", () => {
    const ages = [5, 25, 35, 45, 55, 65];
    expect(pass(">= 30 and < 50", ages)).toEqual([35, 45]);
    expect(pass("< 30 or >= 50", ages)).toEqual([5, 25, 55, 65]);
    expect(pass("not > 30", ages)).toEqual([5, 25]);
    expect(pass("< 10 or > 20 and < 40", ages)).toEqual([5, 25, 35]);
    expect(pass("(< 10 or > 20) and < 40", ages)).toEqual([5, 25, 35]);
    expect(pass("< 30 && ! = 5 || > 60", ages)).toEqual([25, 65]);
    expect(pass("NOT (> 30 AND < 50)", ages)).toEqual([5, 25, 55, 65]);
  });

  it("matches text ignoring case", () => {
    const names = ["Ontario", "Quebec", "ontario north", "Manitoba"];
    expect(pass("= ontario", names)).toEqual(["Ontario"]);
    expect(pass("contains ONT", names)).toEqual(["Ontario", "ontario north"]);
    expect(pass("startswith q", names)).toEqual(["Quebec"]);
    expect(pass("starts with on", names)).toEqual(["Ontario", "ontario north"]);
    expect(pass("endswith BA", names)).toEqual(["Manitoba"]);
    expect(pass("ends with a", names)).toEqual(["Manitoba"]);
  });

  it("reads quoted values, with spaces, commas, brackets and escaped quotes", () => {
    const values = ["New Brunswick", "a, b", "(x)", 'say "hi"', "it's"];
    expect(pass('= "new brunswick"', values)).toEqual(["New Brunswick"]);
    expect(pass("= 'a, b'", values)).toEqual(["a, b"]);
    expect(pass('contains "(x)"', values)).toEqual(["(x)"]);
    expect(pass('contains "say \\"hi\\""', values)).toEqual(['say "hi"']);
    expect(pass("= 'it\\'s'", values)).toEqual(["it's"]);
  });

  it("reads in (...) and between", () => {
    expect(pass("in (1, 3, 5)", [1, 2, 3, 4, 5])).toEqual([1, 3, 5]);
    expect(pass('in (ontario, "new brunswick")', ["Ontario", "New Brunswick", "Quebec"])).toEqual([
      "Ontario",
      "New Brunswick",
    ]);
    expect(pass("between 2 and 4", [1, 2, 3, 4, 5])).toEqual([2, 3, 4]);
    expect(pass("between b and d", ["a", "b", "c", "d", "e"])).toEqual(["b", "c", "d"]);
    expect(pass("between 1 and 3 or = 9", [0, 2, 9])).toEqual([2, 9]);
  });

  it("reads regular expressions with ~ or matches, ignoring case", () => {
    const values = ["abc", "ABD", "xyz", "a1"];
    expect(pass("~ ^ab", values)).toEqual(["abc", "ABD"]);
    expect(pass('matches "^a.$"', values)).toEqual(["a1"]);
    // a backslash stays in the pattern, so \d is a digit
    expect(pass('~ "\\d"', values)).toEqual(["a1"]);
  });

  it("treats a missing value as empty", () => {
    const values = [null, undefined, "", "  ", 0, "x"];
    expect(pass("is empty", values)).toEqual([null, undefined, "", "  "]);
    expect(pass("is not empty", values)).toEqual([0, "x"]);
    // an empty value is not less than anything, but it is not equal to something either
    expect(pass("< 5", values)).toEqual([0]);
    expect(pass("!= x", values)).toEqual([null, undefined, "", "  ", 0]);
    expect(pass('= ""', values)).toEqual([null, undefined, ""]);
  });

  it("orders text with the sorter of the attribute", () => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May"];
    const sorter = sortAs(months);
    expect(pass("> Feb and <= Apr", months, sorter)).toEqual(["Mar", "Apr"]);
    // with the default sorter text is ordered naturally and without regard to case
    expect(pass("> b", ["A", "b", "C", "d"])).toEqual(["C", "d"]);
    // and a number is never ordered against text
    expect(pass("> 10", [5, 50, "abc"])).toEqual([50]);
    expect(pass("> b", [5, 50, "c"])).toEqual(["c"]);
    expect(pass("< item10", ["item2", "item9", "item10", "item11"])).toEqual(["item2", "item9"]);
  });

  it("is not case sensitive about its own words", () => {
    expect(pass("Between 1 AND 2", [0, 1, 2, 3])).toEqual([1, 2]);
    expect(pass("IN (a)", ["a", "b"])).toEqual(["a"]);
    expect(pass("Is Not Empty", ["", "a"])).toEqual(["a"]);
  });

  it("can be used again and again on the same values", () => {
    const test = parseExpression('~ "a"') as (v: unknown) => boolean;
    expect([test("a"), test("a"), test("b"), test("a")]).toEqual([true, true, false, true]);
  });
});

describe("parseExpression: what it refuses", () => {
  const problem = (text: string) => {
    try {
      parseExpression(text);
    } catch (e) {
      expect(e).toBeInstanceOf(ExpressionError);
      return e as ExpressionError;
    }
    throw new Error(`"${text}" should not have been accepted`);
  };

  it("says what is missing, and where", () => {
    expect(problem(">").message).toBe('Expected a value after ">" but found nothing at the end');
    expect(problem("> 3 and").message).toContain("Expected a test");
    expect(problem("(> 3").message).toBe('Expected ")" but found nothing at the end');
    expect(problem('= "abc').message).toBe("The quote is not closed at character 3");
    expect(problem("> 3 < 4").message).toContain('Unexpected "<"');
    expect(problem("between 1 2").message).toBe('Expected "and" in "between" but found "2" at character 11'); // prettier-ignore
    expect(problem("in 1, 2").message).toContain('Expected "(" after "in"');
    expect(problem("in (1 2)").message).toContain('Expected "," or ")"');
    expect(problem("is full").message).toContain('Expected "empty"');
    expect(problem("starts abc").message).toContain('Expected "with"');
  });

  it("explains a value that has no operator", () => {
    const e = problem("Ontario");
    expect(e.message).toContain("Expected an operator");
    expect(e.message).toContain("= Ontario");
    expect(e.position).toBe(0);
  });

  it("refuses a pattern that is not a regular expression", () => {
    expect(problem("~ (").message).toBeTruthy();
    expect(problem("~ [a").message).toContain("is not a valid pattern");
  });

  it("never runs code: a function call or a script is just text it cannot read", () => {
    const g = globalThis as { pvtRan?: boolean };
    expect(() => parseExpression("alert(1)")).toThrow(ExpressionError);
    expect(() => parseExpression("this.constructor.constructor('pvtRan=true')()")).toThrow(
      ExpressionError,
    );
    // as a value it is only ever compared as text
    const test = parseExpression("= \"this.constructor.constructor('pvtRan=true')()\"");
    expect(test?.("x")).toBe(false);
    expect(g.pvtRan).toBeUndefined();
  });
});
