/**
 * Async utility functions — promises, retries, timeouts, batching.
 */

/**
 * Wait for N milliseconds.
 * @example await sleep(1000) // wait 1 second
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Retry an async function up to N times with exponential backoff.
 * @example
 *   const data = await retry(
 *     () => fetch("https://api.example.com/data").then(r => r.json()),
 *     { times: 3, delay: 500, factor: 2 }
 *   )
 */
export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    times?: number;
    delay?: number;
    factor?: number;  // exponential backoff multiplier
    onError?: (error: unknown, attempt: number) => void;
    shouldRetry?: (error: unknown) => boolean;
  } = {}
): Promise<T> {
  const {
    times = 3,
    delay = 1000,
    factor = 2,
    onError,
    shouldRetry = () => true,
  } = options;

  let lastError: unknown;
  for (let attempt = 1; attempt <= times; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      onError?.(error, attempt);
      if (attempt === times || !shouldRetry(error)) {
        throw error;
      }
      const waitMs = delay * Math.pow(factor, attempt - 1);
      await sleep(waitMs);
    }
  }
  throw lastError;
}

/**
 * Add a timeout to any promise. Rejects with TimeoutError if exceeded.
 * @example
 *   const result = await withTimeout(slowFetch(), 5000, "fetch timed out")
 */
export function withTimeout<T>(
  promise: Promise<T>,
  ms: number,
  message = `Operation timed out after ${ms}ms`
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout>;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error(message)), ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timeoutId);
  });
}

/**
 * Run async functions in batches to limit concurrency.
 * @example
 *   const results = await batch(userIds, async (id) => fetchUser(id), 5)
 *   // processes 5 users at a time
 */
export async function batch<T, R>(
  items: T[],
  fn: (item: T, index: number) => Promise<R>,
  concurrency = 5
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let index = 0;

  async function worker(): Promise<void> {
    while (index < items.length) {
      const currentIndex = index++;
      results[currentIndex] = await fn(items[currentIndex], currentIndex);
    }
  }

  const workers = Array.from(
    { length: Math.min(concurrency, items.length) },
    () => worker()
  );
  await Promise.all(workers);
  return results;
}

/**
 * Like batch() but collects errors instead of throwing.
 * Returns array of {value} or {error} objects.
 */
export async function batchSettled<T, R>(
  items: T[],
  fn: (item: T, index: number) => Promise<R>,
  concurrency = 5
): Promise<Array<{ value: R } | { error: unknown }>> {
  return batch(
    items,
    async (item, i) => {
      try {
        const value = await fn(item, i);
        return { value };
      } catch (error) {
        return { error };
      }
    },
    concurrency
  );
}

/**
 * Memoize an async function with optional TTL cache.
 * @example
 *   const cachedFetch = memoizeAsync(fetchUser, { ttl: 60000 })
 *   await cachedFetch(42)  // hits API
 *   await cachedFetch(42)  // returns cached result
 */
export function memoizeAsync<TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => Promise<TReturn>,
  options: {
    ttl?: number;  // milliseconds
    keyFn?: (...args: TArgs) => string;
  } = {}
): (...args: TArgs) => Promise<TReturn> {
  const cache = new Map<string, { value: TReturn; expiresAt: number }>();
  const { ttl, keyFn = (...args) => JSON.stringify(args) } = options;

  return async (...args: TArgs): Promise<TReturn> => {
    const key = keyFn(...args);
    const cached = cache.get(key);
    if (cached && (ttl === undefined || Date.now() < cached.expiresAt)) {
      return cached.value;
    }
    const value = await fn(...args);
    cache.set(key, {
      value,
      expiresAt: ttl !== undefined ? Date.now() + ttl : Infinity,
    });
    return value;
  };
}

/**
 * Debounce an async function — only calls fn after N ms of inactivity.
 * The returned function returns a Promise that resolves when fn runs.
 */
export function debounceAsync<TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => Promise<TReturn>,
  ms: number
): (...args: TArgs) => Promise<TReturn> {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;
  let pendingResolve: ((value: TReturn) => void) | null = null;
  let pendingReject: ((err: unknown) => void) | null = null;

  return (...args: TArgs): Promise<TReturn> => {
    if (timeoutId !== null) clearTimeout(timeoutId);

    return new Promise<TReturn>((resolve, reject) => {
      pendingResolve = resolve;
      pendingReject = reject;
      timeoutId = setTimeout(async () => {
        try {
          const result = await fn(...args);
          pendingResolve?.(result);
        } catch (err) {
          pendingReject?.(err);
        } finally {
          timeoutId = null;
          pendingResolve = null;
          pendingReject = null;
        }
      }, ms);
    });
  };
}

/**
 * Throttle an async function — ensures at most one call per N ms.
 */
export function throttleAsync<TArgs extends unknown[], TReturn>(
  fn: (...args: TArgs) => Promise<TReturn>,
  ms: number
): (...args: TArgs) => Promise<TReturn | undefined> {
  let lastCall = 0;
  let running = false;

  return async (...args: TArgs): Promise<TReturn | undefined> => {
    const now = Date.now();
    if (running || now - lastCall < ms) return undefined;
    running = true;
    lastCall = now;
    try {
      return await fn(...args);
    } finally {
      running = false;
    }
  };
}

/**
 * Race a promise against a timeout. Alias for withTimeout.
 * @example
 *   const result = await raceTimeout(fetchData(), 3000)
 */
export function raceTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return withTimeout(promise, ms);
}

/**
 * Execute promises in sequence (unlike Promise.all which is parallel).
 * @example
 *   const results = await sequential([fn1, fn2, fn3])
 */
export async function sequential<T>(
  fns: Array<() => Promise<T>>
): Promise<T[]> {
  const results: T[] = [];
  for (const fn of fns) {
    results.push(await fn());
  }
  return results;
}

/**
 * Create a deferred promise with exposed resolve/reject.
 * Useful for bridging callbacks with promises.
 * @example
 *   const deferred = createDeferred<string>()
 *   setTimeout(() => deferred.resolve("done"), 1000)
 *   const result = await deferred.promise
 */
export function createDeferred<T>(): {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
} {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
