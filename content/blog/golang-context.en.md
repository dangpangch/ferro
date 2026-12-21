---
title: "Golang/Context"
date: 2025-09-15
slug: "golang-context"
description: "Context is Go's standard library mechanism, introduced in v1.7, for carrying deadlines, cancellation signals, and request-scoped values across goroutines."
tags: ["golang", "context"]
categories: ["Notes"]
author: "ChenHang"
cover: "/images/covers/golang-context.png"
---

## Why do we need Context?

In a classic network server, each incoming request is handled in its own `goroutine`, and that handling may involve several downstream calls such as database queries or RPC services. That raises a few problems:

1. **Request cancellation**: if the client disconnects or the request times out, all related `goroutine`s should stop to avoid wasting resources.
2. **Timeout control**: some operations need a clear deadline; once it passes, they should stop and return a timeout error.
3. **Data propagation**: some data (for example `user_id`, `trace_id`, …) needs to flow safely down the call chain without polluting every function signature.

`context.Context` solves these problems by providing a standard way to pass metadata and cancellation between API boundaries and goroutines.

## How Context works

### The Context interface

The core of the `context` package is the `Context` interface with four methods:

```go
type Context interface {
    // Deadline returns the time when work done on behalf of this context
    // should be canceled. ok is false if no deadline is set.
    Deadline() (deadline time.Time, ok bool)

    // Done returns a channel that is closed when the context is canceled
    // or times out. It may return nil if the context cannot be canceled.
    Done() <-chan struct{}

    // Err returns the reason the context was canceled after Done is closed.
    // It returns nil if the context has not been canceled.
    // Common values are context.Canceled and context.DeadlineExceeded.
    Err() error

    // Value returns the value associated with key in this context.
    // It is mainly used to pass request-scoped data through the call chain.
    Value(key any) any
}
```

### The context tree and propagation

A `Context` has an **inheritance relationship**: every context can derive children, forming a tree. When you create a child from a parent, the two are linked.

The key property is **one-way propagation of cancellation**:

> **When a parent Context is canceled, all child Contexts derived from it are canceled immediately.**

This mechanism is central to clean cancellation and timeout control. For example, if the context representing an HTTP request is canceled because the client disconnected, the child contexts used for database queries and RPC calls are canceled too, interrupting those downstream operations.

## Using Context

The `context` package offers several ways to create and derive contexts.

### Top-level contexts

Two top-level, empty contexts serve as roots for every context tree:

- `context.Background()`: used in main functions, initialization, and tests as the root context. It is never canceled.
- `context.TODO()`: use it when you are not sure which context to use, or when a function may accept a context in the future. It behaves like `Background()`.

### Cancelable contexts

There are three main ways to create a cancelable child context:

1. **`context.WithCancel(parent Context) (ctx Context, cancel CancelFunc)`**

   `WithCancel` returns a derived `ctx` and a `cancel` function. Calling `cancel` cancels `ctx` and all of its children.

   ```go
   // Start a long-running background task that can be stopped manually.
   package main
   import (
       "context"
       "fmt"
       "time"
   )
   func worker(ctx context.Context, name string) {
       for {
           select {
           case <-ctx.Done(): // listen for cancellation
               fmt.Printf("%s: worker cancelled\n", name)
               return
           default:
               fmt.Printf("%s: working...\n", name)
               time.Sleep(1 * time.Second)
           }
       }
   }
   func main() {
       // Create a cancelable context
       ctx, cancel := context.WithCancel(context.Background())
       go worker(ctx, "Worker 1")
       go worker(ctx, "Worker 2")
       // Send a cancellation signal after 3 seconds
       time.Sleep(3 * time.Second)
       fmt.Println("Main: sending cancellation signal")
       cancel() // call cancel
       // Wait briefly to let the workers exit
       time.Sleep(1 * time.Second)
       fmt.Println("Main: finished")
   }
   ```

   In this example, the worker goroutines watch `ctx.Done()` in a `select`. As soon as `main` calls `cancel()`, the channel returned by `ctx.Done()` is closed and the workers exit cleanly.

2. `context.WithDeadline(parent Context, d time.Time) (Context, CancelFunc)`

   `WithDeadline` sets a specific deadline. When the system clock reaches or passes it, the context is canceled automatically.

3. `context.WithTimeout(parent Context, timeout time.Duration) (Context, CancelFunc)`

   `WithTimeout` is a common wrapper around `WithDeadline`. It sets a duration starting from now. When the timeout expires, the context is canceled automatically.

   > **Tip**: whether you use `WithCancel`, `WithDeadline`, or `WithTimeout`, always call `defer cancel()` so resources associated with the context are released when the function returns, even if the operation succeeds.

   ```go
   // Setting a timeout when calling an external API prevents the service
   // from getting stuck on a slow downstream dependency.
   package main
   import (
       "context"
       "fmt"
       "time"
   )
   // Simulate a slow API call
   func thirdPartyAPICall(ctx context.Context) (string, error) {
       select {
       case <-time.After(5 * time.Second): // pretend the API takes 5 seconds
           return "API response", nil
       case <-ctx.Done(): // listen for timeout or cancellation
           return "", ctx.Err() // return the context error
       }
   }
   func main() {
       // Create a context with a 3-second timeout
       ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
       defer cancel() // make sure cancel is called
       fmt.Println("Making API call...")
       result, err := thirdPartyAPICall(ctx)
       if err != nil {
           fmt.Printf("API call failed: %v\n", err) // API call failed: context deadline exceeded
       } else {
           fmt.Printf("API call successful: %s\n", result)
       }
   }
   ```

   Here `thirdPartyAPICall` needs 5 seconds, but the context times out after 3. After 3 seconds `ctx.Done()` is closed and the function returns `context.DeadlineExceeded`.

### Passing values with Context

- **`context.WithValue(parent Context, key, val any) Context`**

  `WithValue` attaches a key/value pair to a context and returns a new one. Read the value with `ctx.Value(key)`. **Best practices**:

  1. **Do not use built-in types as keys**: use an unexported custom type to avoid collisions.
  2. **Only pass request-scoped data**: `Value` should carry data that spans the request path, such as authentication information or a trace ID. **Do not** use it for optional parameters.

  ```go
  // Propagating a trace ID. In a microservice architecture, generating a unique
  // trace ID per request and passing it through every call makes logging and
  // debugging easier.
  package main
  import (
      "context"
      "fmt"
  )
  // Define an unexported custom type as the key.
  type traceIDKey string
  const key traceIDKey = "traceID"
  func processRequest(ctx context.Context) {
      // Read the traceID from the context.
      traceID, ok := ctx.Value(key).(string)
      if !ok {
          traceID = "unknown"
      }
      fmt.Printf("Processing request with Trace ID: %s\n", traceID)
      logSomething(ctx, "Starting database query...")
  }
  func logSomething(ctx context.Context, message string) {
      traceID, ok := ctx.Value(key).(string)
      if !ok {
          traceID = "unknown"
      }
      fmt.Printf("[Log - Trace ID: %s] %s\n", traceID, message)
  }
  func main() {
      // Pretend this is the request entry point: generate a traceID and store it.
      ctx := context.WithValue(context.Background(), key, "xyz-123-abc")
      processRequest(ctx)
  }
  ```

## Best practices

1. **Make `Context` the first parameter**: by convention, a function that accepts a context takes it first, usually named `ctx`.

   ```go
   func DoSomething(ctx context.Context, arg1 string, arg2 int) error { ... }
   ```

2. **Do not store a `Context` in a struct**: pass it explicitly between functions. Storing it in a struct makes its lifetime unclear.

3. **`Context` is safe for concurrent use**: the same context can be used from multiple goroutines.

4. **Only pass data that is truly necessary**: `WithValue` is convenient and easy to abuse. Use it only for request-scoped data that must cross the whole call chain.

5. **Never pass a `nil` context**: even if a function would accept it, pass `context.TODO()` when you are unsure.

## Summary

`context` is an essential part of Go's concurrency model. Its small interface and tree-shaped propagation give concurrent operations a standard way to handle cancellation, timeouts, and data propagation. Understanding the mechanics and following the best practices above helps you write Go programs that are more robust, reliable, and maintainable.

## Further reading

- [context.go](https://go.dev/src/context/context.go)
- [Go Concurrency Patterns: Context](https://go.dev/blog/context)
- [Contexts and structs](https://go.dev/blog/context-and-structs)
- [How to Use Context in Golang (Deadlines, Cancellation, and Passing Values)](https://www.sohamkamani.com/golang/context/)
