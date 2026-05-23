/**
 * Type guard utilities — runtime type checking with TypeScript narrowing.
 *
 * Type guards are functions that return `value is Type`, enabling TypeScript
 * to narrow types in if/else branches.
 */

/**
 * Check if value is a string.
 * @example
 *   if (isString(value)) { value.toUpperCase() }  // TypeScript knows it's string
 */
export function isString(value: unknown): value is string {
  return typeof value === "string";
}

/**
 * Check if value is a non-empty string.
 * @example isNonEmptyString("") → false
 * @example isNonEmptyString("hello") → true
 */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/**
 * Check if value is a number (excluding NaN).
 * @example isNumber(42) → true
 * @example isNumber(NaN) → false
 * @example isNumber("42") → false
 */
export function isNumber(value: unknown): value is number {
  return typeof value === "number" && !Number.isNaN(value);
}

/**
 * Check if value is a finite number.
 * @example isFiniteNumber(Infinity) → false
 * @example isFiniteNumber(42) → true
 */
export function isFiniteNumber(value: unknown): value is number {
  return isNumber(value) && Number.isFinite(value);
}

/**
 * Check if value is a boolean.
 * @example isBoolean(true) → true
 * @example isBoolean(0) → false
 */
export function isBoolean(value: unknown): value is boolean {
  return typeof value === "boolean";
}

/**
 * Check if value is not null and not undefined.
 * @example isDefined(null) → false
 * @example isDefined(0) → true
 */
export function isDefined<T>(value: T | null | undefined): value is T {
  return value !== null && value !== undefined;
}

/**
 * Check if value is not null.
 * @example isNonNull(null) → false
 * @example isNonNull(undefined) → true (undefined is not null)
 */
export function isNonNull<T>(value: T | null): value is T {
  return value !== null;
}

/**
 * Check if value is a plain array.
 * @example isArray([1,2,3]) → true
 * @example isArray({length:3}) → false
 */
export function isArray<T = unknown>(value: unknown): value is T[] {
  return Array.isArray(value);
}

/**
 * Check if value is a non-empty array.
 */
export function isNonEmptyArray<T = unknown>(value: unknown): value is [T, ...T[]] {
  return Array.isArray(value) && value.length > 0;
}

/**
 * Check if value is a plain object (not null, array, Date, etc.).
 * @example isObject({a:1}) → true
 * @example isObject([1,2]) → false
 * @example isObject(new Date()) → false
 */
export function isObject(value: unknown): value is Record<string, unknown> {
  return (
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    !(value instanceof Date) &&
    !(value instanceof RegExp)
  );
}

/**
 * Check if value is a function.
 * @example isFunction(() => {}) → true
 */
export function isFunction(value: unknown): value is (...args: unknown[]) => unknown {
  return typeof value === "function";
}

/**
 * Check if value is a Date object (and valid).
 * @example isDate(new Date()) → true
 * @example isDate(new Date("invalid")) → false
 */
export function isDate(value: unknown): value is Date {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/**
 * Check if value is a Promise.
 */
export function isPromise<T = unknown>(value: unknown): value is Promise<T> {
  return (
    value instanceof Promise ||
    (isObject(value) && isFunction((value as Record<string, unknown>)["then"]))
  );
}

/**
 * Check if value is a valid email string (runtime check).
 */
export function isEmail(value: unknown): value is string {
  return isString(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/**
 * Check if value is a valid URL string.
 */
export function isUrl(value: unknown): value is string {
  if (!isString(value)) return false;
  try {
    new URL(value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Check if value is a valid UUID v4.
 */
export function isUUID(value: unknown): value is string {
  return (
    isString(value) &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value)
  );
}

/**
 * Assert that a value is defined (throws if not).
 * Useful in tests and for narrowing in non-conditional contexts.
 */
export function assertDefined<T>(
  value: T | null | undefined,
  message = "Expected value to be defined"
): asserts value is T {
  if (value === null || value === undefined) {
    throw new Error(message);
  }
}

/**
 * Narrow a union type by checking a discriminant key.
 * @example
 *   if (hasProperty(event, 'orderId')) { event.orderId }
 */
export function hasProperty<K extends string>(
  obj: unknown,
  key: K
): obj is Record<K, unknown> {
  return isObject(obj) && key in obj;
}

/**
 * Create a type guard for a specific string literal union.
 * @example
 *   const isStatus = isOneOf(['pending', 'active', 'inactive'] as const)
 *   if (isStatus(value)) { ... }  // value is 'pending' | 'active' | 'inactive'
 */
export function isOneOf<T extends readonly unknown[]>(
  values: T
): (value: unknown) => value is T[number] {
  const set = new Set(values);
  return (value): value is T[number] => set.has(value);
}

/**
 * Exhaustive switch/match check — TypeScript catches unhandled cases at compile time.
 * @example
 *   switch(status) {
 *     case 'a': ...; break;
 *     case 'b': ...; break;
 *     default: assertNever(status);  // compile error if case missing
 *   }
 */
export function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${JSON.stringify(value)}`);
}
