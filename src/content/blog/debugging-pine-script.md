---
title: "Debugging Pine Script without log.info()"
description: "Set a breakpoint, step through your script bar by bar and read every variable in Pine Studio."
date: 2026-12-05
tags: ["pine script", "guides"]
---

Printing values and guessing is a slow way to find a bug. Pine Studio has a step debugger instead.

![Pine Studio paused on a line, with inline values and the variables panel](../../assets/blog/pine-debugger-dark.webp)

## A script to practise on

```pine
//@version=6
indicator("EMA cross", overlay = true)

fast = ta.ema(close, input.int(9, "Fast"))
slow = ta.ema(close, input.int(21, "Slow"))
up = ta.crossover(fast, slow)

plot(fast, "Fast")
plot(slow, "Slow")
plotshape(up, style = shape.triangleup, location = location.belowbar)
```

## Stop where it matters

1. Click the gutter next to `up = ta.crossover(fast, slow)`, or press `F9`.
2. Run the debugger over the preview chart's bars.
3. When it pauses, read `fast` and `slow` in the variables panel.

Breakpoints can carry a **condition**, a **hit count** or act as a **logpoint**, so you do not have to stop on every bar.

## Step like in any IDE

Step over, into and out, or advance a whole bar at a time. Add watches such as `close - open`, and jump to a particular bar or date to read the call stack there.

> The debugger runs on a frozen copy of the preview chart's bars, so nothing moves while you look.

More on the [Pine Studio page](https://degenview.app/pine-studio/).
