/**
 * String utility functions — type-safe, zero dependencies.
 */

/**
 * Truncate a string to maxLength, appending suffix if truncated.
 * Lodash: _.truncate
 * @example truncate("Hello World", 8) → "Hello..."
 * @example truncate("Hello World", 8, "…") → "Hello W…"
 */
export function truncate(str: string, maxLength: number, suffix = "..."): string {
  if (str.length <= maxLength) return str;
  return str.slice(0, maxLength - suffix.length) + suffix;
}

/**
 * Convert a string to a URL-friendly slug.
 * @example slugify("Hello World!") → "hello-world"
 * @example slugify("  TypeScript Utils  ") → "typescript-utils"
 */
export function slugify(str: string): string {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")      // remove non-word chars
    .replace(/[\s_-]+/g, "-")      // collapse whitespace/underscores to hyphens
    .replace(/^-+|-+$/g, "");      // trim leading/trailing hyphens
}

/**
 * Convert a string to camelCase.
 * Lodash: _.camelCase
 * @example camelCase("hello-world") → "helloWorld"
 * @example camelCase("Hello World") → "helloWorld"
 * @example camelCase("foo_bar_baz") → "fooBarBaz"
 */
export function camelCase(str: string): string {
  return str
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, char) => char.toUpperCase())
    .replace(/^[A-Z]/, (c) => c.toLowerCase());
}

/**
 * Convert a string to snake_case.
 * Lodash: _.snakeCase
 * @example snakeCase("helloWorld") → "hello_world"
 * @example snakeCase("Hello World") → "hello_world"
 */
export function snakeCase(str: string): string {
  return str
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .replace(/[\s-]+/g, "_")
    .toLowerCase()
    .replace(/^_+|_+$/g, "");
}

/**
 * Convert a string to PascalCase.
 * @example pascalCase("hello-world") → "HelloWorld"
 */
export function pascalCase(str: string): string {
  const camel = camelCase(str);
  return camel.charAt(0).toUpperCase() + camel.slice(1);
}

/**
 * Convert a string to kebab-case.
 * Lodash: _.kebabCase
 * @example kebabCase("helloWorld") → "hello-world"
 */
export function kebabCase(str: string): string {
  return snakeCase(str).replace(/_/g, "-");
}

/**
 * Capitalize the first letter of a string.
 * Lodash: _.capitalize (also lowercases the rest)
 * @example capitalizeFirst("hello WORLD") → "Hello WORLD"
 */
export function capitalizeFirst(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Capitalize the first letter of every word.
 * Lodash: _.startCase
 * @example titleCase("hello world") → "Hello World"
 */
export function titleCase(str: string): string {
  return str.replace(/\b\w/g, (c) => c.toUpperCase());
}

/**
 * Simple string template function with {{variable}} syntax.
 * @example template("Hello {{name}}!", {name: "World"}) → "Hello World!"
 */
export function template(
  str: string,
  vars: Record<string, string | number>
): string {
  return str.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    return key in vars ? String(vars[key]) : match;
  });
}

/**
 * Count words in a string.
 * @example countWords("Hello beautiful world") → 3
 */
export function countWords(str: string): number {
  return str.trim() === "" ? 0 : str.trim().split(/\s+/).length;
}

/**
 * Remove HTML tags from a string.
 * @example stripHtml("<p>Hello <b>World</b></p>") → "Hello World"
 */
export function stripHtml(str: string): string {
  return str.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
}

/**
 * Escape HTML special characters.
 * @example escapeHtml("<script>alert('xss')</script>") → "&lt;script&gt;..."
 */
export function escapeHtml(str: string): string {
  const map: Record<string, string> = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#x27;",
  };
  return str.replace(/[&<>"']/g, (c) => map[c]);
}

/**
 * Pad a string on the left to a minimum length.
 * @example padStart("42", 5, "0") → "00042"
 */
export function padStart(str: string, length: number, char = " "): string {
  return str.padStart(length, char);
}

/**
 * Pad a string on the right to a minimum length.
 * @example padEnd("hi", 5, ".") → "hi..."
 */
export function padEnd(str: string, length: number, char = " "): string {
  return str.padEnd(length, char);
}

/**
 * Repeat a string n times.
 * @example repeat("ab", 3) → "ababab"
 */
export function repeat(str: string, n: number): string {
  return str.repeat(Math.max(0, n));
}

/**
 * Check if a string is a valid email address.
 * @example isEmail("user@example.com") → true
 */
export function isEmail(str: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str);
}

/**
 * Check if a string is a valid URL.
 * @example isUrl("https://example.com") → true
 */
export function isUrl(str: string): boolean {
  try {
    new URL(str);
    return true;
  } catch {
    return false;
  }
}

/**
 * Extract all URLs from a string.
 * @example extractUrls("Visit https://example.com and http://test.org") → [...]
 */
export function extractUrls(str: string): string[] {
  const matches = str.match(/https?:\/\/[^\s]+/g);
  return matches || [];
}

/**
 * Count occurrences of a substring.
 * @example countOccurrences("hello world hello", "hello") → 2
 */
export function countOccurrences(str: string, substr: string): number {
  if (!substr) return 0;
  let count = 0;
  let pos = str.indexOf(substr);
  while (pos !== -1) {
    count++;
    pos = str.indexOf(substr, pos + 1);
  }
  return count;
}

/**
 * Reverse a string, correctly handling Unicode surrogate pairs.
 * @example reverseString("Hello") → "olleH"
 */
export function reverseString(str: string): string {
  return [...str].reverse().join("");
}

/**
 * Check if a string is a palindrome (ignoring case and spaces).
 * @example isPalindrome("racecar") → true
 * @example isPalindrome("A man a plan a canal Panama") → true
 */
export function isPalindrome(str: string): boolean {
  const cleaned = str.toLowerCase().replace(/[^a-z0-9]/g, "");
  return cleaned === reverseString(cleaned);
}
