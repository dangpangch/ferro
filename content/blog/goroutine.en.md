---
title: "Goroutine Scheduling: The GMP Model and Channels"
date: 2026-12-17
slug: "goroutine"
description: "Goroutines are the foundation of Go concurrency. Understand the roles of G, M, and P, and how channels make coordination safer."
tags: ["golang", "goroutine"]
categories: ["Notes"]
author: "ChenHang"
cover: "/images/covers/goroutine.png"
---

`go f()` looks simple enough: run the function in a new goroutine. But the questions behind it — where it runs, when it switches, and what happens when it blocks — are the heart of the Go runtime scheduler.

## What is a goroutine?

A goroutine is a lightweight execution unit managed by the Go runtime, not an operating system thread. A few defining traits:

- Its stack starts small and grows or shrinks as needed, so thousands of them can coexist.
- When it blocks, it yields its execution slot; scheduling costs far less than with OS threads.
- It is started by the `go` statement, and the runtime decides which thread it runs on.

`GOMAXPROCS` controls the **number of OS threads executing Go code at the same time**, not the number of goroutines. Use `runtime.GOMAXPROCS(0)` to inspect the current value.

## The roles of G, M, and P

The scheduler has three actors:

| Actor | Meaning |
| --- | --- |
| G | Goroutine, the state of one function execution |
| M | Machine, an operating system thread |
| P | Processor, the scheduling context with a local run queue |

An M must be bound to a P before it can execute a G. Each P has a local run queue; when that queue is full, work moves to the global queue. An idle P steals half of another P's queue — that is work stealing.

The benefit is that most scheduling decisions happen on a P's local queue with little lock contention, while the number of Ms can grow or shrink depending on whether they are blocked.

## When does scheduling happen?

There are several common switch points:

1. **Voluntary yielding**: `runtime.Gosched()`, channel operations, blocking a mutex.
2. **Blocking system calls**: the runtime hands the P to another M so the P is not stuck.
3. **Network I/O**: a goroutine is parked by the netpoller and returned to the queue when ready.
4. **Preemption**: long-running goroutines are preempted. Older versions relied on cooperative preemption at function calls; since Go 1.14 the runtime uses asynchronous preemption for long computation loops.

A tight loop in a goroutine generally does not monopolize a CPU forever, but frequent preemption and switching between many goroutines still have a cost.

## Channels and coordination

A channel is more than a value pipe; it is also a synchronization primitive. Sending on an unbuffered channel waits until a receiver is ready; a buffered channel can complete immediately while the buffer has room or while it is non-empty.

```go
func main() {
	ch := make(chan int)
	go func() {
		for i := 0; i < 3; i++ {
			ch <- i
		}
		close(ch)
	}()

	for v := range ch {
		fmt.Println(v)
	}
}
```

After a channel is closed, receiving returns the zero value and ends a `range` loop. Only the **sender** should close the channel; closing it from a receiver can panic other senders.

## Use context to manage lifetimes

The most common failure is a goroutine leak: a goroutine blocks forever on a channel or I/O call and is never reclaimed. It is usually best to hand cancellation and timeouts to `context`:

```go
func fetch(ctx context.Context, ch <-chan string) error {
	select {
	case v := <-ch:
		fmt.Println(v)
		return nil
	case <-ctx.Done():
		return ctx.Err()
	}
}
```

With `context.WithCancel` or `context.WithTimeout`, a caller can notify every downstream goroutine to exit as soon as the result is no longer needed.

## Common pitfalls

- **Don't use `time.Sleep` to wait for goroutines**: use `sync.WaitGroup`, channels, or `errgroup`.
- **Control concurrency**: launching `go` a hundred thousand times in a loop is not the same as performance; use a buffered channel or semaphore when the fan-out needs a limit.
- **Watch loop variables**: since Go 1.22 a `for` loop variable is declared per iteration, but older code and closures still deserve attention.
- **Plan the exit before starting**: every goroutine should be reclaimable via context, channel close, or timeout.

Once you understand GMP, concurrency problems become concrete: is a queue backed up, is an M blocked, or is the goroutine simply missing an exit path? Following that trail is more effective than blindly adding buffers and timeouts.
