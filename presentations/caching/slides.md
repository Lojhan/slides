---
theme: "@slides/theme"
title: "Caching — Make It Fast, Keep It Sane"
author: "Vinicius Lojhan"
highlighter: shiki
lineNumbers: true
colorSchema: light
transition: slide-left
fonts:
  provider: none
---

# Caching
## Make It Fast, Keep It Sane

<div class="pt-10 text-sm" style="color: var(--lojhan-keppel)">
  Vinicius Lojhan · Dev & Tech
</div>

<!--
Welcome. This talk covers caching from first principles through advanced patterns.
We will look at the theory, the maths, the code, and the traps.
-->

---
layout: default
---

# Agenda

<v-clicks>

- **Why cache?** — latency numbers every dev should know
- **Cache fundamentals** — hits, misses, eviction
- **Eviction policies** — LRU, LFU, TTL, FIFO
- **Write strategies** — write-through, write-behind, write-around
- **HTTP caching** — headers, ETags, CDNs
- **Application-layer caching** — Redis, in-memory, multi-level
- **Cache stampede & invalidation** — the two hard problems
- **Distributed caching** — consistent hashing, partitioning
- **Observability** — metrics that matter

</v-clicks>

<!--
We will move from theory into working code throughout.
-->

---
layout: section
---

# Why Cache?

---
layout: default
---

# Latency Numbers Every Dev Should Know

<v-clicks>

| Operation | Latency |
|---|---|
| L1 cache reference | ~1 ns |
| L2 cache reference | ~4 ns |
| RAM read | ~100 ns |
| SSD random read | ~100 µs |
| Network round-trip (same DC) | ~500 µs |
| Disk seek | ~10 ms |
| Network round-trip (cross-continent) | ~150 ms |
| Database query (cold) | ~10–500 ms |

</v-clicks>

<div v-click class="mt-4 p-3 rounded" style="background: color-mix(in srgb, var(--lojhan-keppel) 12%, transparent); border-left: 3px solid var(--lojhan-keppel)">
  A cache hit at RAM speed is <strong>100 000×</strong> faster than a cross-continent DB query.
</div>

<!--
[click] L1 cache
[click] ...keep clicking through the table
[click] The punchline: the difference between a cache hit and a cold DB query can be five orders of magnitude.
-->

---
layout: default
---

# Cache Fundamentals

<div class="grid grid-cols-3 gap-4 mt-4">
  <div v-click class="p-4 rounded-lg text-center" style="background: color-mix(in srgb, var(--lojhan-keppel) 15%, transparent)">
    <div class="text-3xl font-bold mb-2" style="color: var(--lojhan-keppel)">HIT</div>
    <div class="text-sm">Key found in cache.<br/>Return immediately.</div>
  </div>
  <div v-click class="p-4 rounded-lg text-center" style="background: color-mix(in srgb, var(--lojhan-safira) 15%, transparent)">
    <div class="text-3xl font-bold mb-2" style="color: var(--lojhan-safira)">MISS</div>
    <div class="text-sm">Key not found.<br/>Fetch from origin, then store.</div>
  </div>
  <div v-click class="p-4 rounded-lg text-center" style="background: color-mix(in srgb, #e11d48 15%, transparent)">
    <div class="text-3xl font-bold mb-2" style="color: #e11d48">EVICT</div>
    <div class="text-sm">Cache full.<br/>Remove an entry to make room.</div>
  </div>
</div>

<div v-click class="mt-6">

### Hit Rate

$$\text{Hit Rate} = \frac{\text{Cache Hits}}{\text{Cache Hits} + \text{Cache Misses}}$$

A hit rate of **95 %** means 95 out of 100 requests never reach the origin.

</div>

<!--
These three primitives underpin every caching system.
-->

---
layout: section
---

# Eviction Policies

---
layout: default
---

# LRU — Least Recently Used

````md magic-move
```ts
// Naive map — O(n) LRU
class NaiveLRU<K, V> {
  private map = new Map<K, V>()
  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    return this.map.get(key)
  }

  set(key: K, value: V): void {
    if (this.map.size >= this.capacity) {
      const oldest = this.map.keys().next().value
      this.map.delete(oldest)
    }
    this.map.set(key, value)
  }
}
```
```ts
// O(1) LRU — Map preserves insertion order in JS
class LRU<K, V> {
  private map = new Map<K, V>()
  constructor(private capacity: number) {}

  get(key: K): V | undefined {
    if (!this.map.has(key)) return undefined
    // Re-insert to mark as recently used
    const value = this.map.get(key)!
    this.map.delete(key)
    this.map.set(key, value)
    return value
  }

  set(key: K, value: V): void {
    if (this.map.has(key)) this.map.delete(key)
    else if (this.map.size >= this.capacity) {
      // Oldest = first iterator entry
      this.map.delete(this.map.keys().next().value!)
    }
    this.map.set(key, value)
  }
}
```
````

<!--
The magic-move shows how we evolve from a naive O(n) approach to an O(1) one
by exploiting JS Map's insertion-order guarantees.
-->

---
layout: default
---

# Eviction Policy Comparison

<table class="w-full mt-4 text-sm border-collapse">
  <thead>
    <tr style="background: var(--lojhan-safira); color: var(--lojhan-lavanda)">
      <th class="px-4 py-2 text-left font-semibold">Policy</th>
      <th class="px-4 py-2 text-left font-semibold">Evicts</th>
      <th class="px-4 py-2 text-left font-semibold">Best For</th>
    </tr>
  </thead>
  <tbody>
    <tr v-click style="background: color-mix(in srgb, var(--lojhan-keppel) 10%, transparent)">
      <td class="px-4 py-2 font-bold">LRU</td>
      <td class="px-4 py-2">Least recently used</td>
      <td class="px-4 py-2">General purpose</td>
    </tr>
    <tr v-click>
      <td class="px-4 py-2 font-bold">LFU</td>
      <td class="px-4 py-2">Least frequently used</td>
      <td class="px-4 py-2">Skewed workloads</td>
    </tr>
    <tr v-click style="background: color-mix(in srgb, var(--lojhan-keppel) 10%, transparent)">
      <td class="px-4 py-2 font-bold">TTL</td>
      <td class="px-4 py-2">Expired entries</td>
      <td class="px-4 py-2">Time-sensitive data</td>
    </tr>
    <tr v-click>
      <td class="px-4 py-2 font-bold">FIFO</td>
      <td class="px-4 py-2">Oldest inserted</td>
      <td class="px-4 py-2">Simple queues</td>
    </tr>
    <tr v-click style="background: color-mix(in srgb, var(--lojhan-keppel) 10%, transparent)">
      <td class="px-4 py-2 font-bold">Random</td>
      <td class="px-4 py-2">Random entry</td>
      <td class="px-4 py-2">Low overhead</td>
    </tr>
    <tr v-click>
      <td class="px-4 py-2 font-bold">ARC</td>
      <td class="px-4 py-2">Adaptive (LRU+LFU)</td>
      <td class="px-4 py-2">Mixed workloads</td>
    </tr>
  </tbody>
</table>

---
layout: default
---

# When to Choose What

<v-clicks>

- **LRU** — default choice, 80 % of cases
- **LFU** — hot/cold data (e.g. Zipf distribution)
- **TTL** — session tokens, rate-limit counters
- **ARC** — when you can't predict access patterns

</v-clicks>

---
layout: section
---

# Write Strategies

---
layout: default
---

# Write-Through vs Write-Behind vs Write-Around

```mermaid
flowchart LR
  subgraph Write-Through
    direction TB
    C1(Client) -->|write| CA1(Cache)
    CA1 -->|sync write| DB1[(DB)]
  end
  subgraph Write-Behind
    direction TB
    C2(Client) -->|write| CA2(Cache)
    CA2 -.->|async batch| DB2[(DB)]
  end
  subgraph Write-Around
    direction TB
    C3(Client) -->|write| DB3[(DB)]
    C3 -.->|skip cache| DB3
  end
```

<!--
Write-through: consistent, but every write hits DB → latency.
Write-behind: fast writes, risk of data loss on crash.
Write-around: good for write-once read-rare data.
-->

---
layout: default
---

# Write-Behind in Code

```ts {all|1-10|12-22|24-33|all}
interface WriteQueue<K, V> {
  key: K
  value: V
  timestamp: number
}

// In-memory write buffer
class WriteBehind<K, V> {
  private queue: WriteQueue<K, V>[] = []
  private cache = new Map<K, V>()

  write(key: K, value: V): void {
    // Immediately visible in cache
    this.cache.set(key, value)
    // Enqueue for async flush
    this.queue.push({ key, value, timestamp: Date.now() })
  }

  read(key: K): V | undefined {
    return this.cache.get(key)
  }

  async flush(persist: (key: K, value: V) => Promise<void>): Promise<void> {
    const batch = this.queue.splice(0, this.queue.length)
    await Promise.all(
      batch.map(({ key, value }) => persist(key, value))
    )
  }
}
```

<!--
[click] The queue and cache data structures
[click] Synchronous write to cache, async enqueue
[click] Flush: batch-persist the queue to the real store
[click] Full picture
-->

---
layout: section
---

# HTTP Caching

---
layout: default
---

# HTTP Cache Headers

<v-clicks>

**`Cache-Control`** — the master header

```http
Cache-Control: public, max-age=3600, stale-while-revalidate=60
```

**`ETag`** — fingerprint for conditional requests

```http
ETag: "33a64df551425fcc55e4d42a148795d9f25f89d4"
If-None-Match: "33a64df551425fcc55e4d42a148795d9f25f89d4"
→ 304 Not Modified
```

**`Last-Modified` / `If-Modified-Since`** — time-based conditional

```http
Last-Modified: Wed, 21 Oct 2025 07:28:00 GMT
If-Modified-Since: Wed, 21 Oct 2025 07:28:00 GMT
→ 304 Not Modified
```

**`Vary`** — cache keyed by request headers

```http
Vary: Accept-Encoding, Accept-Language
```

</v-clicks>

---
layout: two-cols-header
---

::header::

# Cache-Control Directives

::left::

**Freshness**

| Directive | Effect |
|---|---|
| `max-age=N` | Fresh for N seconds |
| `s-maxage=N` | Shared cache override |
| `no-cache` | Revalidate every time |
| `no-store` | Never cache |

::right::

**Revalidation & Serving**

| Directive | Effect |
|---|---|
| `stale-while-revalidate=N` | Serve stale for N sec, revalidate in background |
| `stale-if-error=N` | Serve stale if origin errors |
| `immutable` | Never revalidate (content-addressed) |
| `public` / `private` | Shared vs per-user |

<div v-click class="mt-4 p-3 rounded" style="background: color-mix(in srgb, var(--lojhan-keppel) 12%, transparent); border-left: 3px solid var(--lojhan-keppel)">
  <strong>Golden rule:</strong> use <code>immutable</code> + content-hashed filenames for static assets,
  <code>no-cache</code> for HTML entry points.
</div>

---
layout: section
---

# Application-Layer Caching

---
layout: default
---

# Redis — Common Patterns

```ts {all|1-14|16-27|29-40|all}
import { createClient } from 'redis'

const redis = createClient({ url: process.env.REDIS_URL })
await redis.connect()

// ── 1. Cache-aside (lazy population) ───────────────────────────────
async function getUser(id: string) {
  const cached = await redis.get(`user:${id}`)
  if (cached) return JSON.parse(cached)

  const user = await db.users.findById(id)
  await redis.set(`user:${id}`, JSON.stringify(user), { EX: 300 })
  return user
}

// ── 2. Rate limiting with sliding window ───────────────────────────
async function checkRateLimit(ip: string, limit = 100): Promise<boolean> {
  const key = `rl:${ip}:${Math.floor(Date.now() / 60_000)}`
  const count = await redis.incr(key)
  if (count === 1) await redis.expire(key, 60)
  return count <= limit
}

// ── 3. Distributed lock (mutex) ────────────────────────────────────
async function withLock<T>(key: string, ttl: number, fn: () => Promise<T>) {
  const token = crypto.randomUUID()
  const acquired = await redis.set(`lock:${key}`, token, { NX: true, EX: ttl })
  if (!acquired) throw new Error(`Could not acquire lock: ${key}`)

  try { return await fn() }
  finally {
    const cur = await redis.get(`lock:${key}`)
    if (cur === token) await redis.del(`lock:${key}`)
  }
}

// ── 4. Pub/Sub cache invalidation ──────────────────────────────────
await redis.subscribe('cache:invalidate', (message) => {
  const { pattern } = JSON.parse(message)
  localCache.invalidate(pattern)
})
```

<!--
[click] Section 1: cache-aside — the simplest and most common pattern
[click] Section 2: rate limiting — atomic INCR makes this race-condition free
[click] Sections 3-4: distributed lock and pub/sub invalidation
[click] Full file overview
-->

---
layout: default
---

# Multi-Level Cache (L1 + L2)

````md magic-move
```ts
// Start: single Redis layer
async function get(key: string) {
  return redis.get(key)
}
```
```ts
// Add L1: in-process LRU in front of Redis
const l1 = new LRU<string, string>(1000)

async function get(key: string) {
  const hit = l1.get(key)
  if (hit) return hit

  const value = await redis.get(key)
  if (value) l1.set(key, value)
  return value
}
```
```ts
// Add TTL awareness and typed deserialisation
const l1 = new LRU<string, string>(1000)

async function get<T>(key: string): Promise<T | null> {
  const l1Hit = l1.get(key)
  if (l1Hit) return JSON.parse(l1Hit) as T

  const l2Hit = await redis.get(key)
  if (!l2Hit) return null

  l1.set(key, l2Hit)          // warm L1 from L2
  return JSON.parse(l2Hit) as T
}

async function set<T>(key: string, value: T, ttl: number) {
  const serialised = JSON.stringify(value)
  l1.set(key, serialised)
  await redis.set(key, serialised, { EX: ttl })
}

async function del(key: string) {
  l1.delete(key)
  await redis.del(key)
}
```
````

---
layout: section
---

# The Two Hard Problems

---
layout: default
---

# 1 — Cache Stampede (Thundering Herd)

<div class="grid grid-cols-2 gap-6">
<div>

**The problem**

<v-clicks>

- Popular key expires at time `T`
- 1 000 requests arrive at `T+1`
- All miss, all hit the DB simultaneously
- DB overloads → cascading failure

</v-clicks>

</div>
<div v-click>

**Solutions**

<v-clicks>

- **Probabilistic early expiry** (XFetch)
- **Mutex / distributed lock** — one thread recomputes
- **Promise deduplication** — in-flight map
- **Background refresh** — never let it expire

</v-clicks>

</div>
</div>

<div v-click class="mt-4">

```ts
// XFetch: probabilistically recompute before expiry
function shouldEarlyExpire(ttlRemaining: number, delta: number, beta = 1): boolean {
  return Date.now() / 1000 - delta * beta * Math.log(Math.random()) >= ttlRemaining
}
```

</div>

<!--
The thundering herd is one of the most dangerous failure modes in high-traffic systems.
XFetch is elegant — it uses a probabilistic model to start refreshing before expiry.
-->

---
layout: default
---

# Promise Deduplication

```ts {all|1-5|7-16|18-30|all}
// Shared in-flight map — single Promise per key
const inflight = new Map<string, Promise<unknown>>()

type Fetcher<T> = () => Promise<T>

// Wrap any async fetcher with deduplication
function dedupe<T>(key: string, fetcher: Fetcher<T>): Promise<T> {
  if (inflight.has(key)) {
    return inflight.get(key) as Promise<T>
  }

  const promise = fetcher().finally(() => inflight.delete(key))
  inflight.set(key, promise)
  return promise
}

// Cache-aside + deduplication
async function getOrFetch<T>(key: string, fetcher: Fetcher<T>, ttl: number): Promise<T> {
  const cached = await redis.get(key)
  if (cached) return JSON.parse(cached) as T

  return dedupe(key, async () => {
    // Double-check after acquiring "slot"
    const recheckred = await redis.get(key)
    if (recheckred) return JSON.parse(recheckred) as T

    const value = await fetcher()
    await redis.set(key, JSON.stringify(value), { EX: ttl })
    return value
  })
}
```

<!--
[click] The inflight map is the key data structure
[click] dedupe: if a Promise for this key exists, return it — all callers share one fetch
[click] getOrFetch: cache-aside combined with deduplication
[click] Full picture
-->

---
layout: default
---

# 2 — Cache Invalidation

> <v-mark.highlight style="color: var(--lojhan-tangaroa)">"There are only two hard things in Computer Science: cache invalidation and naming things."</v-mark.highlight>
>
> — Phil Karlton

<div class="mt-6 grid grid-cols-3 gap-4">
  <div v-click class="p-3 rounded" style="background: color-mix(in srgb, var(--lojhan-keppel) 12%, transparent)">
    <div class="font-bold mb-1">TTL-based</div>
    <div class="text-sm">Set expiry, accept eventual consistency.<br/>Simple, works well for read-heavy data.</div>
  </div>
  <div v-click class="p-3 rounded" style="background: color-mix(in srgb, var(--lojhan-safira) 12%, transparent)">
    <div class="font-bold mb-1">Event-driven</div>
    <div class="text-sm">Publish invalidation events on write.<br/>Strong consistency, extra infra.</div>
  </div>
  <div v-click class="p-3 rounded" style="background: color-mix(in srgb, #e11d48 12%, transparent)">
    <div class="font-bold mb-1">Tag-based</div>
    <div class="text-sm">Group keys under tags, invalidate tag.<br/>Surgical precision.</div>
  </div>
</div>

---
layout: default
---

# Tag-Based Invalidation

```ts {all|1-14|16-30|32-38|all}
// Tag registry: tag → Set<cacheKey>
const tagIndex = new Map<string, Set<string>>()

async function setWithTags<T>(
  key: string,
  value: T,
  ttl: number,
  tags: string[],
) {
  await redis.set(key, JSON.stringify(value), { EX: ttl })
  for (const tag of tags) {
    await redis.sAdd(`tag:${tag}`, key)       // Redis Set per tag
    await redis.expire(`tag:${tag}`, ttl + 60)
  }
}

async function invalidateTag(tag: string): Promise<number> {
  const keys = await redis.sMembers(`tag:${tag}`)
  if (!keys.length) return 0

  // Pipeline for efficiency
  const pipeline = redis.multi()
  for (const key of keys) pipeline.del(key)
  pipeline.del(`tag:${tag}`)
  await pipeline.exec()

  return keys.length
}

// Usage
await setWithTags('product:42', product, 3600, ['products', 'category:electronics'])
await setWithTags('product:99', product2, 3600, ['products', 'category:electronics'])

// Invalidate everything in a category at once
const evicted = await invalidateTag('category:electronics')
console.log(`Evicted ${evicted} keys`)
```

<!--
[click] Tag registry — Redis Sets as the index
[click] invalidateTag: pipeline all deletes for efficiency
[click] Usage: one call evicts all products in a category
[click] Full overview
-->

---
layout: section
---

# Distributed Caching

---
layout: default
---

# Consistent Hashing

```mermaid
flowchart LR
  subgraph Ring["Hash Ring (0 → 2³²)"]
    direction LR
    N1((Node A\n0–85)) --> N2((Node B\n86–170))
    N2 --> N3((Node C\n171–255))
    N3 --> N1
  end
  K1[key: 'user:1'\nhash → 50] -->|maps to| N1
  K2[key: 'product:9'\nhash → 120] -->|maps to| N2
  K3[key: 'session:X'\nhash → 200] -->|maps to| N3
```

<v-clicks>

- Adding a node only remaps **~1/n** of keys (not all)
- Removing a node remaps only that node's keys to the next
- **Virtual nodes** smooth load distribution

</v-clicks>

---
layout: default
---

# Observability — Metrics That Matter

<div class="grid grid-cols-2 gap-6 mt-2">
<div>

<v-clicks>

**Counters**
- `cache.hits` / `cache.misses`
- `cache.evictions`
- `cache.errors`

**Gauges**
- `cache.size` (entries)
- `cache.memory_bytes`
- `cache.connections`

</v-clicks>

</div>
<div>

<v-clicks>

**Histograms**
- `cache.get.duration_ms`
- `cache.set.duration_ms`

**Derived**
- Hit rate = hits / (hits + misses)
- Miss cost = avg DB latency × miss rate × RPS
- Memory efficiency = useful data / total memory

</v-clicks>

</div>
</div>

<div v-click class="mt-4 p-3 rounded text-sm font-mono" style="background: var(--lojhan-tangaroa); color: var(--lojhan-lavanda)">
  # Prometheus example<br/>
  cache_hit_rate = rate(cache_hits_total[5m]) / (rate(cache_hits_total[5m]) + rate(cache_misses_total[5m]))
</div>

---
layout: default
---

# Quick Reference Cheatsheet

<div class="grid grid-cols-2 gap-4 text-sm mt-2">
<div>

**When to cache**
<v-clicks>

- ✅ Read-heavy, write-rare data
- ✅ Expensive computations (DB joins, ML inference)
- ✅ External API calls with rate limits
- ❌ Frequently mutated data without invalidation strategy
- ❌ User-specific security-sensitive data in shared caches

</v-clicks>

</div>
<div>

**Common pitfalls**
<v-clicks>

- 🚨 Forgetting to invalidate on write
- 🚨 Caching `null` results → negative cache poisoning
- 🚨 No stampede protection on high-traffic keys
- 🚨 Unbounded in-memory caches → OOM
- 🚨 Using cache as a source of truth

</v-clicks>

</div>
</div>

---
layout: cover
---

# Thank You

**Vinicius Lojhan** · Dev & Tech

<div class="mt-4 text-sm" style="color: var(--lojhan-keppel)">
  <carbon:logo-github class="inline mr-1" /> github.com/lojhan &nbsp;·&nbsp;
  <carbon:logo-linkedin class="inline mr-1" /> in/lojhan &nbsp;·&nbsp;
  <carbon:at class="inline mr-1" /> lojhan.dev
</div>

<!--
Questions? Let's talk caching.
-->
