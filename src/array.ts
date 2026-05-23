/**
 * Array utility functions — type-safe, zero dependencies.
 * Lodash equivalents with full TypeScript generics.
 */

/**
 * Split an array into chunks of a given size.
 * Lodash: _.chunk
 * @example chunk([1,2,3,4,5], 2) → [[1,2],[3,4],[5]]
 */
export function chunk<T>(array: T[], size: number): T[][] {
  if (size <= 0) throw new RangeError("chunk size must be > 0");
  const result: T[][] = [];
  for (let i = 0; i < array.length; i += size) {
    result.push(array.slice(i, i + size));
  }
  return result;
}

/**
 * Remove duplicate values, preserving first occurrence.
 * Lodash: _.uniq
 * @example unique([1,2,2,3,1]) → [1,2,3]
 */
export function unique<T>(array: T[]): T[] {
  return [...new Set(array)];
}

/**
 * Remove duplicates using a key selector function.
 * Lodash: _.uniqBy
 * @example uniqueBy([{id:1,x:1},{id:1,x:2}], x=>x.id) → [{id:1,x:1}]
 */
export function uniqueBy<T, K>(array: T[], keyFn: (item: T) => K): T[] {
  const seen = new Set<K>();
  return array.filter((item) => {
    const key = keyFn(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Group array elements by a key.
 * Lodash: _.groupBy
 * @example groupBy([{type:'a'},{type:'b'},{type:'a'}], x=>x.type)
 *          → {a:[{type:'a'},{type:'a'}], b:[{type:'b'}]}
 */
export function groupBy<T, K extends string | number | symbol>(
  array: T[],
  keyFn: (item: T) => K
): Record<K, T[]> {
  return array.reduce((acc, item) => {
    const key = keyFn(item);
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<K, T[]>);
}

/**
 * Flatten a nested array by one level.
 * Lodash: _.flatten
 * @example flatten([[1,2],[3,[4]]]) → [1,2,3,[4]]
 */
export function flatten<T>(array: (T | T[])[]): T[] {
  return array.reduce<T[]>((acc, val) => {
    if (Array.isArray(val)) {
      acc.push(...val);
    } else {
      acc.push(val);
    }
    return acc;
  }, []);
}

/**
 * Recursively flatten a nested array.
 * Lodash: _.flattenDeep
 * @example flattenDeep([1,[2,[3,[4]]]]) → [1,2,3,4]
 */
export function flattenDeep<T>(array: unknown[]): T[] {
  return array.reduce<T[]>((acc, val) => {
    if (Array.isArray(val)) {
      acc.push(...flattenDeep<T>(val));
    } else {
      acc.push(val as T);
    }
    return acc;
  }, []);
}

/**
 * Zip multiple arrays together.
 * Lodash: _.zip
 * @example zip([1,2,3], ['a','b','c']) → [[1,'a'],[2,'b'],[3,'c']]
 */
export function zip<T extends unknown[][]>(
  ...arrays: T
): { [K in keyof T]: T[K] extends (infer U)[] ? U : never }[] {
  const length = Math.min(...arrays.map((a) => a.length));
  return Array.from({ length }, (_, i) => arrays.map((a) => a[i])) as any;
}

/**
 * Return elements in array1 that are NOT in array2.
 * Lodash: _.difference
 * @example difference([1,2,3,4], [2,4]) → [1,3]
 */
export function difference<T>(array1: T[], array2: T[]): T[] {
  const set2 = new Set(array2);
  return array1.filter((item) => !set2.has(item));
}

/**
 * Return elements present in both arrays (intersection).
 * Lodash: _.intersection
 * @example intersection([1,2,3], [2,3,4]) → [2,3]
 */
export function intersection<T>(array1: T[], array2: T[]): T[] {
  const set2 = new Set(array2);
  return unique(array1.filter((item) => set2.has(item)));
}

/**
 * Return elements in either array but not both (symmetric difference).
 * @example symmetricDifference([1,2,3], [2,3,4]) → [1,4]
 */
export function symmetricDifference<T>(array1: T[], array2: T[]): T[] {
  return [
    ...difference(array1, array2),
    ...difference(array2, array1),
  ];
}

/**
 * Create an array of numbers in [start, end) with optional step.
 * Lodash: _.range
 * @example range(0, 10, 2) → [0,2,4,6,8]
 * @example range(5) → [0,1,2,3,4]
 */
export function range(start: number, end?: number, step = 1): number[] {
  if (end === undefined) {
    end = start;
    start = 0;
  }
  if (step === 0) throw new RangeError("step cannot be 0");
  const result: number[] = [];
  if (step > 0) {
    for (let i = start; i < end; i += step) result.push(i);
  } else {
    for (let i = start; i > end; i += step) result.push(i);
  }
  return result;
}

/**
 * Shuffle array in place using Fisher-Yates algorithm.
 * Lodash: _.shuffle (note: this mutates the array)
 * @example shuffle([1,2,3,4,5]) → [3,1,4,5,2] (random)
 */
export function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

/**
 * Pick n random elements from array without replacement.
 * Lodash: _.sampleSize
 * @example sample([1,2,3,4,5], 3) → [3,1,4] (random)
 */
export function sample<T>(array: T[], n = 1): T[] {
  return shuffle(array).slice(0, Math.min(n, array.length));
}

/**
 * Split array into two groups based on a predicate.
 * Lodash: _.partition
 * @example partition([1,2,3,4,5], x => x % 2 === 0) → [[2,4],[1,3,5]]
 */
export function partition<T>(
  array: T[],
  predicate: (item: T) => boolean
): [T[], T[]] {
  const truthy: T[] = [];
  const falsy: T[] = [];
  for (const item of array) {
    (predicate(item) ? truthy : falsy).push(item);
  }
  return [truthy, falsy];
}

/**
 * Count occurrences of each element (or by key function).
 * Lodash: _.countBy
 * @example countBy([1,2,2,3,3,3]) → {1:1, 2:2, 3:3}
 */
export function countBy<T, K extends string | number | symbol>(
  array: T[],
  keyFn: (item: T) => K = (item) => item as unknown as K
): Record<K, number> {
  return array.reduce((acc, item) => {
    const key = keyFn(item);
    acc[key] = (acc[key] || 0) + 1;
    return acc;
  }, {} as Record<K, number>);
}

/**
 * Sort array by one or more key functions.
 * Lodash: _.sortBy
 * @example sortBy(users, u => u.age, u => u.name)
 */
export function sortBy<T>(
  array: T[],
  ...keyFns: ((item: T) => unknown)[]
): T[] {
  return [...array].sort((a, b) => {
    for (const fn of keyFns) {
      const av = fn(a);
      const bv = fn(b);
      if (av < bv) return -1;
      if (av > bv) return 1;
    }
    return 0;
  });
}

/**
 * Get min element by key function.
 * @example minBy([{age:30},{age:20}], x=>x.age) → {age:20}
 */
export function minBy<T>(array: T[], keyFn: (item: T) => number): T | undefined {
  if (!array.length) return undefined;
  return array.reduce((min, item) => (keyFn(item) < keyFn(min) ? item : min));
}

/**
 * Get max element by key function.
 * @example maxBy([{age:30},{age:20}], x=>x.age) → {age:30}
 */
export function maxBy<T>(array: T[], keyFn: (item: T) => number): T | undefined {
  if (!array.length) return undefined;
  return array.reduce((max, item) => (keyFn(item) > keyFn(max) ? item : max));
}

/**
 * Sum array values or by key function.
 * @example sum([1,2,3,4]) → 10
 * @example sumBy(items, x => x.price) → 99.97
 */
export function sum(array: number[]): number {
  return array.reduce((acc, val) => acc + val, 0);
}

export function sumBy<T>(array: T[], keyFn: (item: T) => number): number {
  return sum(array.map(keyFn));
}
