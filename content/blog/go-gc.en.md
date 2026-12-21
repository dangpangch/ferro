---
title: "Go Garbage Collection: Tricolor Marking and Write Barriers"
date: 2026-12-18
slug: "go-gc"
description: "How does Go's GC keep pauses short? A tour of tricolor marking, write barriers, GOGC, and GOMEMLIMIT."
tags: ["golang", "gc"]
categories: ["Notes"]
author: "ChenHang"
cover: "/images/covers/go-gc.png"
---

Go's garbage collector is a concurrent mark-sweep collector. Its goal is not zero pauses, but pauses short enough to feel like zero. The key ideas are tricolor marking, write barriers, and two tuning knobs.

## Where does memory come from?

The GC cares about objects on the heap. Variables on the stack are released naturally when a function returns and need no GC; once escape analysis decides a variable may still be referenced after the function returns, it is allocated on the heap.

```bash
go build -gcflags=-m ./...
```

An `escapes to heap` line in the output is the result of escape analysis. Reducing unnecessary escapes is often more effective than tuning GC parameters.

## Tricolor marking

The marking phase colors objects in three shades:

- **White**: not visited yet.
- **Grey**: discovered, but its children have not been scanned yet.
- **Black**: the node and all its references have been scanned.

Starting from roots (stacks, globals, registers, and so on), reachable objects are marked grey and put on the mark queue. When a grey object is scanned, its white children turn grey; when the scan of the object finishes, it turns black. At the end of marking, objects still white are unreachable and can be swept.

The problem: marking is **concurrent**, and the mutator is still changing pointers. Without extra constraints, an object that should be marked could be missed because a pointer was overwritten, and then collected incorrectly.

## Write barriers

Go uses write barriers to keep marking correct. A write barrier is compiler-inserted logic around pointer writes that records changes to object references so concurrent marking cannot miss a reachable object.

Since Go 1.8 the runtime has used a hybrid write barrier that handles both newly allocated objects and overwritten references during marking. You do not need to memorize the implementation, but remember this:

> GC correctness does not come from pausing every goroutine; it comes from write barriers and the mark queue.

## Where do pauses happen?

Most GC phases run concurrently with your program, but there are still two short stop-the-world phases:

1. **Mark setup**: prepare the state needed for marking.
2. **Mark termination**: finish marking and switch phases.

These are usually short, but not zero. The real GC cost shows up more in marking work that shares CPU with the application, and in sweeping the garbage that allocation creates.

## Sweeping and tuning knobs

Sweeping is lazy: white objects are reclaimed as memory is allocated, and the collector adjusts the next GC target based on allocation rate.

### GOGC

`GOGC` is the most common GC parameter, with a default of `100`. It means the next GC heap target is twice the live heap from the previous cycle — in other words, GC triggers when allocation grows by an amount comparable to the live data.

```bash
GOGC=200 ./app    # fewer GCs, more memory
GOGC=50 ./app     # more frequent GCs, lower memory use
GOGC=off ./app    # disable GOGC-triggered GC; use with care
```

### GOMEMLIMIT

Since Go 1.19 you can set a soft memory limit with `GOMEMLIMIT`:

```bash
GOMEMLIMIT=1GiB ./app
```

Above this value the runtime triggers GC more aggressively, but it is a soft limit and cannot guarantee a hard ceiling. A common pattern is to set a container memory limit, then set `GOMEMLIMIT` slightly below it.

## Reducing GC pressure

- **Observe with `GODEBUG=gctrace=1`**: look at GC count, STW time, and heap size before changing anything.
- **Reduce allocations**: preallocate slices and maps, reuse buffers, and avoid temporary objects on hot paths.
- **Use `sync.Pool` carefully**: it suits temporary objects with clear reuse value; it is not a silver bullet.
- **Locate allocations with pprof**: `go tool pprof` shows which functions allocate, which is more reliable than guessing.
- **Don't rely on finalizers**: `runtime.SetFinalizer` does not guarantee timely execution. Close files, connections, and locks explicitly.

## Common misconceptions

- **GC only manages memory**: open files, database connections, and goroutine lifetimes still need explicit handling.
- **Smaller GOGC is always better**: it lowers peak memory but adds CPU overhead and more GC cycles.
- **Larger GOGC is always faster**: memory use and cache locality may suffer; benchmark it.
- **`runtime.GC()` improves performance**: manual GC adds pauses. Don't call it in production without a concrete reason.

If you remember one thing: Go's GC is designed around concurrent marking with short stop-the-world phases, and the most effective optimization is usually removing heap allocations from hot paths.
