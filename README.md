# @bhupendra05/typescript-utils

Type-safe TypeScript utility functions — zero runtime dependencies. A modern, typed alternative to lodash.

## Install

```bash
npm install @bhupendra05/typescript-utils
# or copy src/ into your project — no build step needed
```

## Modules

| Module | Functions |
|--------|-----------|
| `array` | chunk, unique, groupBy, flatten, zip, difference, intersection, range, shuffle, sample, partition, sortBy, countBy, minBy, maxBy, sum |
| `object` | pick, omit, deepClone, merge, mapValues, mapKeys, flattenObject, invertObject, isEqual, get, set, filterObject |
| `string` | truncate, slugify, camelCase, snakeCase, pascalCase, kebabCase, capitalizeFirst, titleCase, template, countWords, stripHtml, escapeHtml, isEmail, isUrl, isPalindrome |
| `async` | sleep, retry, withTimeout, batch, batchSettled, memoizeAsync, debounceAsync, throttleAsync, sequential, createDeferred |
| `type-guards` | isString, isNumber, isBoolean, isDefined, isNonNull, isArray, isObject, isFunction, isDate, isPromise, isEmail, isUrl, isUUID, assertDefined, hasProperty, isOneOf, assertNever |

## Array

```typescript
import { chunk, unique, groupBy, flatten, zip, difference,
         intersection, range, shuffle, sample, partition,
         sortBy, countBy, minBy, maxBy, sum, sumBy } from './src/array'

chunk([1,2,3,4,5], 2)           // [[1,2],[3,4],[5]]
unique([1,2,2,3,1])             // [1,2,3]
groupBy(users, u => u.role)     // {admin:[...], user:[...]}
flatten([[1,2],[3,[4]]])         // [1,2,3,[4]]
zip([1,2,3], ['a','b','c'])     // [[1,'a'],[2,'b'],[3,'c']]
difference([1,2,3,4], [2,4])   // [1,3]
intersection([1,2,3], [2,3,4]) // [2,3]
range(0, 10, 2)                 // [0,2,4,6,8]
range(5)                        // [0,1,2,3,4]
shuffle([1,2,3,4,5])            // [3,1,5,2,4] (random)
sample([1,2,3,4,5], 3)          // [3,1,4] (random)
partition([1,2,3,4], x => x%2 === 0) // [[2,4],[1,3]]
sortBy(users, u => u.age, u => u.name) // sorted
countBy([1,2,2,3,3,3])         // {1:1, 2:2, 3:3}
minBy(users, u => u.age)        // user with min age
sum([1,2,3,4])                  // 10
sumBy(items, x => x.price)      // 99.97
```

## Object

```typescript
import { pick, omit, deepClone, merge, mapValues, mapKeys,
         flattenObject, invertObject, isEqual, get, set } from './src/object'

pick({a:1,b:2,c:3}, ['a','c'])         // {a:1,c:3}
omit({a:1,b:2,c:3}, ['b'])             // {a:1,c:3}
deepClone({a:{b:[1,2,3]}})             // deep copy (new reference)
merge({a:{x:1}}, {a:{y:2}})           // {a:{x:1,y:2}}
mapValues({a:1,b:2}, x => x*2)         // {a:2,b:4}
mapKeys({a:1}, (v,k) => k.toUpperCase()) // {A:1}
flattenObject({a:{b:{c:1}}})           // {'a.b.c':1}
invertObject({a:'x',b:'y'})            // {x:'a',y:'b'}
isEqual({a:[1,2]}, {a:[1,2]})          // true
get(obj, 'a.b.c', 'default')           // deep get with fallback
set(obj, 'a.b.c', 42)                  // deep set (immutable)
```

## String

```typescript
import { truncate, slugify, camelCase, snakeCase, pascalCase,
         kebabCase, capitalizeFirst, titleCase, template,
         countWords, stripHtml, escapeHtml, isPalindrome } from './src/string'

truncate("Hello World", 8)        // "Hello..."
slugify("Hello World!")           // "hello-world"
camelCase("hello-world")          // "helloWorld"
camelCase("foo_bar_baz")          // "fooBarBaz"
snakeCase("helloWorld")           // "hello_world"
pascalCase("hello-world")         // "HelloWorld"
kebabCase("helloWorld")           // "hello-world"
capitalizeFirst("hello")          // "Hello"
titleCase("hello world")          // "Hello World"
template("Hello {{name}}!", {name:"World"})  // "Hello World!"
countWords("Hello beautiful world")  // 3
stripHtml("<p>Hello <b>World</b></p>") // "Hello World"
escapeHtml("<script>xss</script>")     // "&lt;script&gt;..."
isPalindrome("racecar")           // true
```

## Async

```typescript
import { sleep, retry, withTimeout, batch, memoizeAsync,
         debounceAsync, sequential, createDeferred } from './src/async'

// Wait
await sleep(1000)

// Retry with exponential backoff (1s, 2s, 4s delays)
const data = await retry(
  () => fetchData(),
  { times: 3, delay: 1000, factor: 2 }
)

// Timeout
const result = await withTimeout(slowFetch(), 5000)

// Batch concurrency limit (5 at a time)
const users = await batch(
  userIds,
  async (id) => fetchUser(id),
  5
)

// Memoize with TTL
const cached = memoizeAsync(fetchUser, { ttl: 60_000 })
await cached(42)  // hits API
await cached(42)  // returns cache (for 60 seconds)

// Debounce async
const search = debounceAsync(async (q: string) => fetchResults(q), 300)

// Sequential (unlike Promise.all which is parallel)
const results = await sequential([fn1, fn2, fn3])

// Deferred
const {promise, resolve, reject} = createDeferred<string>()
setTimeout(() => resolve("done"), 1000)
await promise
```

## Type Guards

```typescript
import { isString, isNumber, isDefined, isArray, isObject,
         isDate, assertDefined, isOneOf, assertNever } from './src/type-guards'

// Narrowing
if (isString(value)) { value.toUpperCase() }    // TS knows it's string
if (isNumber(value)) { value.toFixed(2) }       // TS knows it's number
if (isDefined(value)) { value.doSomething() }   // TS narrows out null/undefined
if (isArray<User>(value)) { value[0].name }     // TS knows it's User[]
if (isObject(value)) { value.someKey }          // TS knows it's Record

// Assertions
assertDefined(user, "user must exist")         // throws if null/undefined

// Discriminant unions
const isStatus = isOneOf(['pending', 'active', 'done'] as const)
if (isStatus(value)) { /* value is 'pending' | 'active' | 'done' */ }

// Exhaustive check (compile error if switch missing a case)
switch(status) {
  case 'a': ...; break
  case 'b': ...; break
  default: assertNever(status)  // TypeScript catches at compile time
}
```

## Comparison to Lodash

| lodash | this library |
|--------|-------------|
| `_.chunk` | `chunk` |
| `_.uniq` | `unique` |
| `_.groupBy` | `groupBy` |
| `_.flatten` | `flatten` |
| `_.difference` | `difference` |
| `_.pick` | `pick` |
| `_.omit` | `omit` |
| `_.cloneDeep` | `deepClone` |
| `_.merge` | `merge` |
| `_.mapValues` | `mapValues` |
| `_.get` | `get` |
| `_.isEqual` | `isEqual` |
| `_.camelCase` | `camelCase` |
| `_.truncate` | `truncate` |
| `_.range` | `range` |

**Why this over lodash?**
- Zero runtime dependencies (no bundle bloat)
- Full TypeScript types with generics (lodash types are often `any`)
- Smaller: import only what you use (ESM tree-shakeable)
- Modern ES2020+ APIs (no legacy IE support overhead)

## License

MIT
