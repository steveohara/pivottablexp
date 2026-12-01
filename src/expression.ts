import type { Sorter, Value } from "./types";
import { isNumeric, naturalSort } from "./utils";

/*
 * Filter expressions: the text a person types in the "Expression" box of a filter box, such as
 *
 *   >= 30 and < 50
 *   contains "ab" or starts with Q
 *   in (Ontario, Quebec) and not = Quebec
 *   between 10 and 20
 *   is not empty
 *   ~ "^a.*z$"
 *
 * It is read by a small parser and turned into a function. Nothing is ever passed to eval or
 * Function, so a stored expression cannot run code.
 *
 * Grammar (words are not case sensitive; text is compared ignoring case):
 *
 *   expression := and ( "or" and )*
 *   and        := not ( "and" not )*
 *   not        := "not" not | "(" expression ")" | test
 *   test       := ( "=" | "==" | "!=" | "<>" | "<" | "<=" | ">" | ">=" | "~" | "matches"
 *                 | "contains" | "startswith" | "starts with" | "endswith" | "ends with" ) value
 *               | "in" "(" value ( "," value )* ")"
 *               | "between" value "and" value
 *               | "is" [ "not" ] "empty"
 *   value      := a word (no spaces or brackets) | 'text' | "text"
 *
 * "&&", "||" and "!" can be used for "and", "or" and "not".
 */

/** Thrown for an expression that cannot be read. The message says what is wrong and where. */
export class ExpressionError extends Error {
  /** The index in the text where the problem is */
  readonly position: number;

  constructor(message: string, position: number) {
    super(message);
    this.name = "ExpressionError";
    this.position = position;
  }
}

/** Tells whether a value of the attribute is let through */
export type ValuePredicate = (value: Value) => boolean;

type TokenKind = "word" | "string" | "op" | "(" | ")" | "," | "end";

interface Token {
  kind: TokenKind;
  text: string;
  position: number;
}

/** A value written in an expression */
interface Operand {
  text: string;
  lower: string;
  /** The number it holds, or null if it is not one */
  num: number | null;
}

const TWO_CHAR_OPERATORS = ["<=", ">=", "!=", "<>", "==", "&&", "||"];
const ONE_CHAR_OPERATORS = "=<>~!";
const COMPARISONS = ["=", "==", "!=", "<>", "<", "<=", ">", ">=", "~"];

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    if (/\s/.test(ch)) {
      i++;
    } else if (ch === "(" || ch === ")" || ch === ",") {
      tokens.push({ kind: ch, text: ch, position: i });
      i++;
    } else if (ch === '"' || ch === "'") {
      // a backslash only escapes the quote and itself, so that "\d+" still means \d+ in a pattern
      let text = "";
      let j = i + 1;
      for (;;) {
        if (j >= source.length)
          throw new ExpressionError(`The quote is not closed at character ${i + 1}`, i);
        const c = source[j];
        if (c === "\\" && (source[j + 1] === ch || source[j + 1] === "\\")) {
          text += source[j + 1];
          j += 2;
        } else if (c === ch) {
          break;
        } else {
          text += c;
          j++;
        }
      }
      tokens.push({ kind: "string", text, position: i });
      i = j + 1;
    } else if (TWO_CHAR_OPERATORS.includes(source.substr(i, 2))) {
      tokens.push({ kind: "op", text: source.substr(i, 2), position: i });
      i += 2;
    } else if (ONE_CHAR_OPERATORS.includes(ch)) {
      tokens.push({ kind: "op", text: ch, position: i });
      i++;
    } else {
      let j = i;
      while (j < source.length && !/[\s(),"']/.test(source[j])) j++;
      tokens.push({ kind: "word", text: source.slice(i, j), position: i });
      i = j;
    }
  }
  tokens.push({ kind: "end", text: "", position: source.length });
  return tokens;
}

const describe = (token: Token) => (token.kind === "end" ? "nothing" : `"${token.text}"`);

const where = (token: Token) =>
  token.kind === "end" ? "at the end" : `at character ${token.position + 1}`;

function fail(message: string, token: Token): never {
  throw new ExpressionError(`${message} ${where(token)}`, token.position);
}

function operand(token: Token): Operand {
  const text = token.text;
  return { text, lower: text.toLowerCase(), num: isNumeric(text) ? Number(text) : null };
}

const textOf = (value: Value): string => (value == null ? "" : String(value));

class Parser {
  private index = 0;

  constructor(
    private readonly tokens: Token[],
    private readonly sorter: Sorter,
  ) {}

  private peek(): Token {
    return this.tokens[this.index];
  }

  private next(): Token {
    const token = this.tokens[this.index];
    if (token.kind !== "end") this.index++;
    return token;
  }

  private isWord(token: Token, ...words: string[]): boolean {
    return token.kind === "word" && words.includes(token.text.toLowerCase());
  }

  private isOp(token: Token, ...ops: string[]): boolean {
    return token.kind === "op" && ops.includes(token.text);
  }

  parse(): ValuePredicate {
    const result = this.parseOr();
    const rest = this.peek();
    if (rest.kind !== "end") {
      fail(
        `Unexpected ${describe(rest)}. Join tests with "and" or "or", and put a value that has spaces or brackets in quotes.`,
        rest,
      );
    }
    return result;
  }

  private parseOr(): ValuePredicate {
    let left = this.parseAnd();
    while (this.isWord(this.peek(), "or") || this.isOp(this.peek(), "||")) {
      this.next();
      const a = left;
      const b = this.parseAnd();
      left = (v) => a(v) || b(v);
    }
    return left;
  }

  private parseAnd(): ValuePredicate {
    let left = this.parseNot();
    while (this.isWord(this.peek(), "and") || this.isOp(this.peek(), "&&")) {
      this.next();
      const a = left;
      const b = this.parseNot();
      left = (v) => a(v) && b(v);
    }
    return left;
  }

  private parseNot(): ValuePredicate {
    const token = this.peek();
    if (this.isWord(token, "not") || this.isOp(token, "!")) {
      this.next();
      const inner = this.parseNot();
      return (v) => !inner(v);
    }
    if (token.kind === "(") {
      this.next();
      const inner = this.parseOr();
      const close = this.peek();
      if (close.kind !== ")") fail(`Expected ")" but found ${describe(close)}`, close);
      this.next();
      return inner;
    }
    return this.parseTest();
  }

  private parseOperand(after: string): Operand {
    const token = this.next();
    if (token.kind !== "word" && token.kind !== "string") {
      fail(`Expected a value after ${after} but found ${describe(token)}`, token);
    }
    return operand(token);
  }

  private parseTest(): ValuePredicate {
    const token = this.next();
    if (token.kind === "op") {
      if (!COMPARISONS.includes(token.text)) {
        fail(`Expected a test such as >= 30 but found ${describe(token)}`, token);
      }
      const value = this.parseOperand(`"${token.text}"`);
      switch (token.text) {
        case "=":
        case "==":
          return this.equals(value);
        case "!=":
        case "<>": {
          const same = this.equals(value);
          return (v) => !same(v);
        }
        case "<":
          return this.ordered(value, (c) => c < 0);
        case "<=":
          return this.ordered(value, (c) => c <= 0);
        case ">":
          return this.ordered(value, (c) => c > 0);
        case ">=":
          return this.ordered(value, (c) => c >= 0);
        default:
          return this.matches(value, token); // "~"
      }
    }
    if (token.kind === "word") {
      switch (token.text.toLowerCase()) {
        case "matches":
          return this.matches(this.parseOperand(`"${token.text}"`), token);
        case "contains": {
          const { lower } = this.parseOperand(`"${token.text}"`);
          return (v) => textOf(v).toLowerCase().includes(lower);
        }
        case "startswith":
          return this.startsOrEnds(token, "startsWith");
        case "endswith":
          return this.startsOrEnds(token, "endsWith");
        case "starts":
        case "ends": {
          const withWord = this.next();
          if (!this.isWord(withWord, "with"))
            fail(`Expected "with" after "${token.text}"`, withWord);
          return this.startsOrEnds(
            token,
            token.text.toLowerCase() === "starts" ? "startsWith" : "endsWith",
          );
        }
        case "in":
          return this.parseIn(token);
        case "between": {
          const low = this.parseOperand(`"${token.text}"`);
          const and = this.next();
          if (!this.isWord(and, "and") && !this.isOp(and, "&&")) {
            fail(`Expected "and" in "between" but found ${describe(and)}`, and);
          }
          const high = this.parseOperand(`"and"`);
          const atLeast = this.ordered(low, (c) => c >= 0);
          const atMost = this.ordered(high, (c) => c <= 0);
          return (v) => atLeast(v) && atMost(v);
        }
        case "is": {
          let negate = false;
          let word = this.next();
          if (this.isWord(word, "not")) {
            negate = true;
            word = this.next();
          }
          if (!this.isWord(word, "empty"))
            fail(`Expected "empty" after "is" but found ${describe(word)}`, word);
          return negate ? (v) => textOf(v).trim() !== "" : (v) => textOf(v).trim() === "";
        }
      }
    }
    if (token.kind === "end") {
      fail(`Expected a test such as >= 30 or contains abc`, token);
    }
    fail(
      `Expected an operator such as =, >=, contains or in before ${describe(token)}, for example = ${token.text}`,
      token,
    );
  }

  private parseIn(inToken: Token): ValuePredicate {
    const open = this.next();
    if (open.kind !== "(")
      fail(`Expected "(" after "${inToken.text}" but found ${describe(open)}`, open);
    const tests: ValuePredicate[] = [];
    for (;;) {
      tests.push(this.equals(this.parseOperand(tests.length ? `","` : `"("`)));
      const separator = this.next();
      if (separator.kind === ")") break;
      if (separator.kind !== ",")
        fail(`Expected "," or ")" but found ${describe(separator)}`, separator);
    }
    return (v) => tests.some((test) => test(v));
  }

  private startsOrEnds(token: Token, method: "startsWith" | "endsWith"): ValuePredicate {
    const { lower } = this.parseOperand(`"${token.text}"`);
    return (v) => textOf(v).toLowerCase()[method](lower);
  }

  /** Numbers are equal as numbers, anything else is equal ignoring case */
  private equals({ lower, num }: Operand): ValuePredicate {
    return (v) => {
      const text = textOf(v);
      if (num != null && isNumeric(text)) return Number(text) === num;
      return text.toLowerCase() === lower;
    };
  }

  /**
   * Compares with the operand. With the default sorter, numbers are compared as numbers and text as
   * text, and a number is never ordered against text (so "> 10" does not let "abc" through). A sorter
   * set for the attribute (months, say) is used as it is. An empty value is never ordered.
   */
  private ordered(value: Operand, accept: (comparison: number) => boolean): ValuePredicate {
    const custom = this.sorter !== naturalSort;
    return (v) => {
      const text = textOf(v);
      if (text.trim() === "") return false;
      if (custom) return accept(this.sorter(text, value.text));
      const numeric = isNumeric(text);
      if (numeric !== (value.num != null)) return false;
      return accept(
        numeric
          ? Number(text) - (value.num as number)
          : naturalSort(text.toLowerCase(), value.lower),
      );
    };
  }

  private matches(value: Operand, token: Token): ValuePredicate {
    let pattern: RegExp;
    try {
      pattern = new RegExp(value.text, "i");
    } catch (e) {
      fail(`"${value.text}" is not a valid pattern (${e instanceof Error ? e.message : e})`, token);
    }
    return (v) => pattern.test(textOf(v));
  }
}

/**
 * Reads a filter expression and returns the function that tests a value against it, or null when the
 * text is empty (nothing to filter). Throws an ExpressionError when the text cannot be read.
 *
 * @param text Expression to parse
 * @param sorter orders values for <, <=, > and >= when they are not numbers (default: naturalSort)
 */
export function parseExpression(text: string, sorter: Sorter = naturalSort): ValuePredicate | null {
  if (text.trim() === "") return null;
  return new Parser(tokenize(text), sorter).parse();
}
