import type { Sorter, Value } from "./types";
/** Thrown for an expression that cannot be read. The message says what is wrong and where. */
export declare class ExpressionError extends Error {
    /** The index in the text where the problem is */
    readonly position: number;
    constructor(message: string, position: number);
}
/** Tells whether a value of the attribute is let through */
export type ValuePredicate = (value: Value) => boolean;
/**
 * Reads a filter expression and returns the function that tests a value against it, or null when the
 * text is empty (nothing to filter). Throws an ExpressionError when the text cannot be read.
 *
 * @param text Expression to parse
 * @param sorter orders values for <, <=, > and >= when they are not numbers (default: naturalSort)
 */
export declare function parseExpression(text: string, sorter?: Sorter): ValuePredicate | null;
