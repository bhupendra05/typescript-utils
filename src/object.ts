/**
 * Object utility functions — type-safe, zero dependencies.
 */

/**
 * Pick specific keys from an object.
 * Lodash: _.pick
 * @example pick({a:1,b:2,c:3}, ['a','c']) → {a:1,c:3}
 */
export function pick<T extends object, K extends keyof T>(
  obj: T,
  keys: K[]
): Pick<T, K> {
  return keys.reduce((acc, key) => {
    if (key in obj) acc[key] = obj[key];
    return acc;
  }, {} as Pick<T, K>);
}

/**
 * Omit specific keys from an object.
 * Lodash: _.omit
 * @example omit({a:1,b:2,c:3}, ['b']) → {a:1,c:3}
 */
export function omit<T extends object, K extends keyof T>(
  obj: T,
  keys: K[]
): Omit<T, K> {
  const keySet = new Set(keys as string[]);
  return Object.fromEntries(
    Object.entries(obj).filter(([k]) => !keySet.has(k))
  ) as Omit<T, K>;
}

/**
 * Deep clone an object (handles nested objects, arrays, Date, RegExp).
 * Lodash: _.cloneDeep
 * @example deepClone({a: {b: [1,2,3]}}) → {a: {b: [1,2,3]}} (new reference)
 */
export function deepClone<T>(value: T): T {
  if (value === null || typeof value !== "object") return value;
  if (value instanceof Date) return new Date(value.getTime()) as unknown as T;
  if (value instanceof RegExp) return new RegExp(value.source, value.flags) as unknown as T;
  if (value instanceof Map) {
    return new Map([...value].map(([k, v]) => [deepClone(k), deepClone(v)])) as unknown as T;
  }
  if (value instanceof Set) {
    return new Set([...value].map(deepClone)) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map(deepClone) as unknown as T;
  }
  const cloned = Object.create(Object.getPrototypeOf(value));
  for (const key of Object.keys(value as object)) {
    cloned[key] = deepClone((value as Record<string, unknown>)[key]);
  }
  return cloned;
}

/**
 * Deep merge two objects. Later keys win. Arrays are replaced, not merged.
 * Lodash: _.merge
 * @example merge({a:{x:1}}, {a:{y:2}}) → {a:{x:1,y:2}}
 */
export function merge<T extends object>(target: T, ...sources: Partial<T>[]): T {
  const result = deepClone(target);
  for (const source of sources) {
    for (const key in source) {
      const sourceVal = source[key];
      const targetVal = result[key as keyof T];
      if (
        sourceVal &&
        typeof sourceVal === "object" &&
        !Array.isArray(sourceVal) &&
        targetVal &&
        typeof targetVal === "object" &&
        !Array.isArray(targetVal)
      ) {
        result[key as keyof T] = merge(
          targetVal as object,
          sourceVal as object
        ) as T[typeof key];
      } else {
        result[key as keyof T] = deepClone(sourceVal) as T[typeof key];
      }
    }
  }
  return result;
}

/**
 * Map object values, keeping keys intact.
 * Lodash: _.mapValues
 * @example mapValues({a:1,b:2}, x => x*2) → {a:2,b:4}
 */
export function mapValues<T extends object, U>(
  obj: T,
  fn: (value: T[keyof T], key: keyof T) => U
): { [K in keyof T]: U } {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [
      key,
      fn(value as T[keyof T], key as keyof T),
    ])
  ) as { [K in keyof T]: U };
}

/**
 * Map object keys, keeping values intact.
 * Lodash: _.mapKeys
 * @example mapKeys({a:1,b:2}, (v,k) => k.toUpperCase()) → {A:1,B:2}
 */
export function mapKeys<T extends object>(
  obj: T,
  fn: (value: T[keyof T], key: string) => string
): Record<string, T[keyof T]> {
  return Object.fromEntries(
    Object.entries(obj).map(([key, value]) => [
      fn(value as T[keyof T], key),
      value,
    ])
  );
}

/**
 * Flatten a nested object using dot notation keys.
 * @example flattenObject({a:{b:{c:1}},d:2}) → {'a.b.c':1, d:2}
 */
export function flattenObject(
  obj: Record<string, unknown>,
  prefix = "",
  separator = "."
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const key in obj) {
    const fullKey = prefix ? `${prefix}${separator}${key}` : key;
    const val = obj[key];
    if (val && typeof val === "object" && !Array.isArray(val) && !(val instanceof Date)) {
      Object.assign(result, flattenObject(val as Record<string, unknown>, fullKey, separator));
    } else {
      result[fullKey] = val;
    }
  }
  return result;
}

/**
 * Invert an object (swap keys and values).
 * Lodash: _.invert
 * @example invertObject({a:'x', b:'y'}) → {x:'a', y:'b'}
 */
export function invertObject<K extends string, V extends string>(
  obj: Record<K, V>
): Record<V, K> {
  return Object.fromEntries(
    Object.entries(obj).map(([k, v]) => [v, k])
  ) as Record<V, K>;
}

/**
 * Check if two values are deeply equal.
 * Lodash: _.isEqual
 * @example isEqual({a:[1,2]}, {a:[1,2]}) → true
 */
export function isEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (a === null || b === null) return false;
  if (typeof a !== typeof b) return false;
  if (a instanceof Date && b instanceof Date) return a.getTime() === b.getTime();
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => isEqual(v, b[i]));
  }
  if (typeof a === "object" && typeof b === "object") {
    const keysA = Object.keys(a as object);
    const keysB = Object.keys(b as object);
    if (keysA.length !== keysB.length) return false;
    return keysA.every((k) =>
      isEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])
    );
  }
  return false;
}

/**
 * Get a nested value by dot-notation path with optional default.
 * Lodash: _.get
 * @example get({a:{b:{c:42}}}, 'a.b.c') → 42
 * @example get({a:1}, 'a.b.c', 'default') → 'default'
 */
export function get<T = unknown>(
  obj: unknown,
  path: string,
  defaultValue?: T
): T {
  const keys = path.split(".");
  let current: unknown = obj;
  for (const key of keys) {
    if (current == null || typeof current !== "object") {
      return defaultValue as T;
    }
    current = (current as Record<string, unknown>)[key];
  }
  return (current === undefined ? defaultValue : current) as T;
}

/**
 * Set a nested value by dot-notation path (mutates a deep clone).
 * Lodash: _.set
 * @example set({a:{b:1}}, 'a.b', 99) → {a:{b:99}}
 */
export function set<T extends object>(obj: T, path: string, value: unknown): T {
  const result = deepClone(obj);
  const keys = path.split(".");
  let current: Record<string, unknown> = result as unknown as Record<string, unknown>;
  for (let i = 0; i < keys.length - 1; i++) {
    const key = keys[i];
    if (!current[key] || typeof current[key] !== "object") {
      current[key] = {};
    }
    current = current[key] as Record<string, unknown>;
  }
  current[keys[keys.length - 1]] = value;
  return result;
}

/**
 * Filter object keys by predicate.
 * @example filterObject({a:1,b:2,c:3}, (v,k) => v > 1) → {b:2,c:3}
 */
export function filterObject<T extends object>(
  obj: T,
  predicate: (value: T[keyof T], key: keyof T) => boolean
): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([k, v]) => predicate(v as T[keyof T], k as keyof T))
  ) as Partial<T>;
}
