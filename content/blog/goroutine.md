---
title: "Goroutine 调度：GMP 模型与 channel"
date: 2026-12-17
slug: "goroutine"
description: "Goroutine 是 Go 并发的基石。理解 G、M、P 的分工，以及 channel 如何让协作更安全。"
tags: ["golang", "goroutine"]
categories: ["笔记"]
author: "ChenHang"
cover: "/images/covers/goroutine.png"
---

`go f()` 做的事情看起来很简单：让函数在新 goroutine 中运行。但“运行在哪里、什么时候切换、阻塞了怎么办”这些问题的答案，构成了 Go 运行时调度器的核心。

## Goroutine 是什么

Goroutine 是由 Go 运行时管理的轻量级执行单元，不是操作系统线程。它有几个特点：

- 初始栈很小，按需增长和收缩，因此可以同时创建成千上万个；
- 阻塞时会主动交出执行权，调度成本远低于系统线程；
- 由 `go` 语句启动，运行时决定它在哪个线程上执行。

`GOMAXPROCS` 控制的是**同时执行 Go 代码的操作系统线程数量**，不是 goroutine 的数量。可以用 `runtime.GOMAXPROCS(0)` 查看当前值。

## G、M、P 的分工

调度器里有三个角色：

| 角色 | 含义 |
| --- | --- |
| G | Goroutine，一次函数执行的状态 |
| M | Machine，操作系统线程 |
| P | Processor，调度上下文，持有本地运行队列 |

M 必须绑定一个 P 才能执行 G。P 有自己的本地运行队列，本地队列满了会放到全局队列；空闲的 P 会从其他 P 的队列里“偷”一半任务，这就是 work stealing。

这套模型的好处是：大部分调度决策只在 P 的本地队列上完成，锁竞争少；而 M 的数量可以根据阻塞情况动态增减。

## 什么时候会发生调度

常见的切换点有几类：

1. **主动让出**：`runtime.Gosched()`、channel 操作、mutex 阻塞；
2. **系统调用阻塞**：运行时把 P 交给另一个 M，避免整个 P 被卡住；
3. **网络 I/O**：通过 netpoller 挂起 goroutine，就绪后再放回队列；
4. **抢占**：长时间运行的 goroutine 会被抢占。较早的版本依赖函数调用时的协作式抢占；从 Go 1.14 起，运行时会用异步抢占处理长时间的计算循环。

所以一个死循环 Goroutine 一般不会永远霸占 CPU，但频繁抢占和大量 goroutine 切换仍然有成本。

## channel 与 goroutine 的协作

channel 不只是传值工具，也是同步原语。无缓冲 channel 的发送和接收要同时就绪；带缓冲 channel 在缓冲未满或非空时可以直接完成。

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

关闭 channel 后，接收方会拿到零值并结束 `range`。但只有**发送方**应该关闭 channel，接收方关闭会让其他发送方 panic。

## 用 context 管住生命周期

最容易出现的问题是 goroutine 泄漏：一个 goroutine 永远阻塞在 channel 或 I/O 上，没人能回收它。推荐把取消信号和超时统一交给 `context`：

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

配合 `context.WithCancel` 或 `context.WithTimeout`，调用方可以在不需要结果时立即通知所有下游退出。

## 几个常见坑

- **不要用 `time.Sleep` 等 goroutine 结束**，用 `sync.WaitGroup`、channel 或 `errgroup`；
- **控制并发数**：循环里直接 `go` 十万次并不等于高性能，必要时用带缓冲 channel 或信号量限制并发；
- **注意循环变量**：从 Go 1.22 起，`for` 循环变量按每次迭代声明，但旧代码或闭包捕获仍需留意；
- **先有退出条件，再启动 goroutine**：每个 goroutine 都应该能通过 context、channel 关闭或超时被回收。

理解 GMP 之后，很多并发问题会变得具体：是队列积压、是 M 被阻塞，还是 goroutine 根本没有退出路径。顺着这条线排查，比盲目加缓冲和超时更有效。
