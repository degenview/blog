---
title: "Put live Binance trades on a chart with Pine Script"
description: "Connect Binance's public trade stream as your own symbol, then mark large trades and build a trade tape with a few lines of Pine."
date: 2026-12-08
tags: ["pine script", "guides"]
draft: false
---

A Pine script cannot open a WebSocket. DegenView can: add Binance's trade stream as a data source, and the trades become a symbol that any script can read.

> **Not released yet.** This needs **Settings ▸ Data Sources**, which is not in a released version of
> DegenView. It is coming. No Binance account or API key is needed.

![A one second chart of the live trade stream, with labels on the seconds that traded the most](../../assets/blog/binance-trades-live.webp)

## Connect the stream

1. Open **Settings ▸ Data Sources**, then **Add a source ▸ Add a stream…**.
2. Enter the **Address**:

```text
wss://data-stream.binance.vision/ws/btcusdt@aggTrade
```

3. Open **Advanced options** and enter the **History address**. DegenView asks it when it connects and after a gap, so the chart does not start empty:

```text
https://data-api.binance.vision/api/v3/aggTrades?symbol=BTCUSDT&limit=1000
```

4. Press **Test stream**, then **Continue**.

Each message is one aggregate trade, the fills of one order at one price. Here is one, with some fields left out:

```json
{
  "e": "aggTrade",
  "s": "BTCUSDT",
  "a": 4159131777,
  "p": "47414.95000000",
  "q": "0.00076000",
  "T": 1796768795712,
  "m": true
}
```

## Map the columns

DegenView reads most of this by itself. Check that it shows:

| Setting | Value |
| --- | --- |
| The data is | Trades |
| Time column | `T`, Unix milliseconds |
| Price | `p` |
| Size | `q` |

Under **Advanced options**, set **Trade id column** to `a`. The history and the stream overlap, and the id tells DegenView that a trade it reads twice is one trade.

On the last step, name the **Symbol** `BTC_TRADES`. Under **Advanced options**, set **Keep data for (days)** to `2`, because a trade stream grows quickly. Press **Add**. The source should show **Connected**.

## Chart the trades

Search for `BTC_TRADES` and set the chart to **1s**. This is the stream itself, and it moves as trades arrive.

Now mark the seconds with the most volume. Open Pine Studio, create a script, paste this and add it to the chart from **Indicators**:

```pine
//@version=6
indicator("Binance big seconds", overlay = true, max_labels_count = 500)

minimum = input.float(0.2, "Mark candles with at least this many BTC", minval = 0.0, step = 0.1)

if volume >= minimum
    label.new(bar_index, close, str.tostring(volume, "#.##"), style = label.style_label_down, color = color.new(color.gray, 70), textcolor = chart.fg_color, size = size.small)
```

On this chart `close` is the last traded price in each second and `volume` is the BTC traded in it.

## Mark bursts on your normal chart

You can keep your usual BTCUSDT chart and read the stream from there. `request.security_lower_tf()` returns one entry for each second inside a candle that had a trade. Use a chart of 1 minute or longer.

```pine
//@version=6
indicator("Binance trade bursts", overlay = true, max_labels_count = 500)

minimum = input.float(0.5, "Mark seconds with at least this many BTC", minval = 0.0, step = 0.1)

// One entry for each second of this bar that had a trade
[prices, amounts] = request.security_lower_tf("CUSTOM:BTC_TRADES", "1S", [close, volume])

if array.size(amounts) > 0
    for i = 0 to array.size(amounts) - 1
        amount = array.get(amounts, i)
        if amount >= minimum
            price = array.get(prices, i)
            label.new(bar_index, price, str.tostring(amount, "#.##"), style = label.style_label_left, color = color.new(color.gray, 70), textcolor = chart.fg_color, size = size.small)
```

Raise or lower the number in the script's settings to suit how busy the market is.

## Add a trade tape

This script keeps the newest seconds in a table in the corner of the chart:

```pine
//@version=6
indicator("Binance trade tape", overlay = true)

rows = input.int(8, "Rows", minval = 1, maxval = 20)

[stamps, prices, amounts] = request.security_lower_tf("CUSTOM:BTC_TRADES", "1S", [time, close, volume])

// The newest seconds, kept across bars
var tapeTime = array.new_int()
var tapePrice = array.new_float()
var tapeAmount = array.new_float()

if array.size(amounts) > 0
    for i = 0 to array.size(amounts) - 1
        array.push(tapeTime, array.get(stamps, i))
        array.push(tapePrice, array.get(prices, i))
        array.push(tapeAmount, array.get(amounts, i))
        if array.size(tapeTime) > rows
            array.shift(tapeTime)
            array.shift(tapePrice)
            array.shift(tapeAmount)

var tape = table.new(position.top_right, 3, 21, border_width = 1)

if barstate.islast and array.size(tapeTime) > 0
    table.cell(tape, 0, 0, "Time", text_color = color.gray)
    table.cell(tape, 1, 0, "Price", text_color = color.gray)
    table.cell(tape, 2, 0, "BTC", text_color = color.gray)
    newest = array.size(tapeTime) - 1
    for i = 0 to newest
        row = i + 1
        k = newest - i
        table.cell(tape, 0, row, str.format_time(array.get(tapeTime, k), "HH:mm:ss"), text_color = chart.fg_color)
        table.cell(tape, 1, row, str.tostring(array.get(tapePrice, k), format.mintick), text_color = chart.fg_color)
        table.cell(tape, 2, row, str.tostring(array.get(tapeAmount, k), "#.####"), text_color = chart.fg_color)
```

The times are in the market's time zone, which is UTC for Binance.

![A one minute BTCUSDT chart with burst labels and the trade tape](../../assets/blog/binance-bursts-tape.webp)

## What to expect

- **Delay.** The `BTC_TRADES` chart updates as trades arrive. Data requested from another chart, as in the last two scripts, refreshes about every 30 seconds.
- **Seconds, not single trades.** A script sees one candle per second. Trades within the same second are added together.
- **No buy or sell side.** These scripts show how much traded, not who started the trade.
- **History.** The chart starts with the last 1,000 trades, a few minutes' worth, and grows from there while DegenView is running.
- **Labels.** A script keeps at most 500.

For another market, change the symbol in both addresses, give the source its own name such as `ETH_TRADES`, and use that name in the scripts.
