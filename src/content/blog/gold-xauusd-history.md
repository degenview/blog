---
title: "Download gold (XAUUSD) history and chart it in DegenView"
description: "Get daily gold prices since 1999 from Dukascopy, import them, keep them current and backtest a strategy on them."
date: 2026-12-10
tags: ["guides", "data"]
draft: false
---

[Dukascopy](https://www.dukascopy.com), a Swiss bank, publishes its price history, and
[dukascopy-node](https://www.dukascopy-node.app/instrument/xauusd) downloads it from the command
line. For spot gold (XAUUSD) that means daily candles since June 1999 and one-minute candles since
May 2003, with no account and no API key.

> **Not released yet.** Downloading works today. Importing the files needs
> **Settings ▸ Data Sources**, which is not in a released version of DegenView. It is coming.

This post downloads both, imports them into DegenView as symbols of your own, keeps them up to date
and backtests a strategy on them. You need [Node.js](https://nodejs.org) for the download.

## Download the history

Make a folder for the files:

```bash
mkdir -p ~/gold
```

Daily candles, all of them:

```bash
npx dukascopy-node -i xauusd -from 1999-06-03 -t d1 -f csv -v -vu units -fn xauusd-d1 -dir ~/gold
```

One-minute candles since September 2026:

```bash
npx dukascopy-node -i xauusd -from 2026-09-01 -t m1 -f csv -v -vu units -fn xauusd-m1 -dir ~/gold
```

The first run asks to install the package. The daily file has about 8,300 rows and arrives in
seconds. The one-minute file is larger: a little over three months is about 100,000 rows and 5 MB.

| Option | Meaning |
| --- | --- |
| `-i xauusd` | Spot gold in US dollars |
| `-from`, `-to` | First day, and where to stop (now, if left out) |
| `-t` | Candle length: `m1`, `m5`, `m15`, `m30`, `h1`, `h4`, `d1`, `mn1`, or `s1` and `tick` |
| `-f csv` | Write a CSV file |
| `-v -vu units` | Include volume, as plain numbers |
| `-fn`, `-dir` | File name and folder |
| `-p ask` | Ask prices. The default is bid |

A file looks like this. The time is in Unix milliseconds, UTC, and marks the start of the candle:

```csv
timestamp,open,high,low,close,volume
928368000000,265.05,266.7,263.75,265.7,1978867200
928454400000,265.9,266.75,264.9,265,1603564800
```

The volume is what Dukascopy saw on its own platform, not the volume of the whole gold market.

## Repair the oldest daily candles

On 122 days between 1999 and 2002 the daily data puts the close below the low of the same day.
DegenView refuses such a candle and says how many rows it could not read. You can leave those days
out, start your download at `2003-05-05` instead, or widen the low (and high) so that each candle
holds its own open and close. Save this as `fix-candles.mjs`:

```js
// Widens high and low so that each candle holds its own open and close.
import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2];
const [header, ...rows] = readFileSync(file, "utf8").trim().split("\n");
let changed = 0;

const fixed = rows.map((row) => {
  const [time, open, high, low, close, volume] = row.split(",").map(Number);
  const top = Math.max(high, open, close);
  const bottom = Math.min(low, open, close);
  if (top !== high || bottom !== low) changed++;
  return [time, open, top, bottom, close, volume].join(",");
});

writeFileSync(file, [header, ...fixed].join("\n") + "\n");
console.log(`Fixed ${changed} candles`);
```

Then run it on the daily file:

```bash
node fix-candles.mjs ~/gold/xauusd-d1.csv
```

It changes the numbers, so keep that in mind if you study those early years closely.

## Import the files

1. Open **Settings ▸ Data Sources** and choose **Add a source ▸ Add a file…**.
2. Click **Choose file…**, pick `xauusd-d1.csv` and continue.
3. Check the columns. DegenView recognises these files as **Candles**, with the time in
   **Unix milliseconds**, the time zone **UTC** and a length of **1D**.
4. The symbol is already filled in as `XAUUSD_D1`. Turn on **Follow changes to the file** and
   click **Add**.

![The Columns step with the gold file's columns already filled in](../../assets/blog/gold-columns.webp)

Do the same with `xauusd-m1.csv`, which becomes `XAUUSD_M1` with a length of **1m**.

## Chart it

Search for the full name, `XAUUSD_D1` or `XAUUSD_M1`; the result is marked **Your data**. (A plain
search for `XAUUSD` also finds gold from DegenView's built-in sources.) The one-minute series also
draws any longer candle, such as 5 minutes or 1 hour. The daily series draws daily candles and
longer ones. Drawings, indicators and price alerts work as on any other market.

![Monthly gold candles from 1999 to 2026](../../assets/blog/gold-monthly.webp)

## Keep it current

DegenView reads a followed file again whenever it changes. It only adds and corrects candles, and
never removes any. So an update does not need the whole history: it can overwrite the file with the
last few days, and the older candles stay.

For one-minute candles, run this in a terminal and leave it open:

```bash
while true; do
  npx --yes dukascopy-node -i xauusd -from "$(date -u -v-7d +%F)" -t m1 -f csv -v -vu units \
    -ch -chpath ~/gold/.cache -fn xauusd-m1 -dir ~/gold
  sleep 60
done
```

`-ch` keeps finished days on disk, so they are not downloaded every minute. `date -v-7d` is the
macOS spelling; on Linux write `date -u -d '7 days ago' +%F`.

The daily file only holds finished days, so once a day is enough:

```bash
npx --yes dukascopy-node -i xauusd -from "$(date -u -v-30d +%F)" -t d1 -f csv -v -vu units -fn xauusd-d1 -dir ~/gold
```

If you ever use **More ▸ Clear data…** or remove a source, run the full download again first: by
then the file only holds the recent days.

## Use it in Pine Script

Any script can read your series. This one, on a daily Bitcoin chart, shows how many ounces of gold
one bitcoin buys:

```pine
//@version=6
indicator("Bitcoin priced in gold")

gold = request.security("CUSTOM:XAUUSD_D1", timeframe.period, close)

plot(close / gold, "Ounces per bitcoin", color = color.orange)
```

![The script plotting ounces of gold per bitcoin under a daily Bitcoin chart](../../assets/blog/gold-bitcoin-ratio.webp)

## Backtest a strategy

With the history imported, you can test a strategy on it in Pine Studio. This one holds gold while
the 50-day average is above the 200-day average, and stays out otherwise:

```pine
//@version=6
strategy("Gold trend following", overlay = true, initial_capital = 10000,
     default_qty_type = strategy.percent_of_equity, default_qty_value = 100,
     commission_type = strategy.commission.percent, commission_value = 0.01)

fastLength = input.int(50, "Fast average", minval = 1)
slowLength = input.int(200, "Slow average", minval = 1)

fast = ta.sma(close, fastLength)
slow = ta.sma(close, slowLength)

if ta.crossover(fast, slow)
    strategy.entry("Long", strategy.long)
if ta.crossunder(fast, slow)
    strategy.close("Long")

plot(fast, "Fast", color = color.orange)
plot(slow, "Slow", color = color.gray)
```

1. Open Pine Studio, create a script and paste the code.
2. Click the market button above the preview chart, choose **Your data** and pick `XAUUSD_D1`.
3. Set the timeframe to **1D**.
4. Next to it, change **500 bars** to **20,000 bars**. This matters: with 500 bars there is not
   enough history after the 200-day average for this strategy to make a single trade.
5. Open the **Report** tab.

![Pine Studio's report for the strategy on 8,347 days of gold](../../assets/blog/gold-backtest.webp)

On the data from June 3, 1999 to December 9, 2026, with the repaired early candles, the report
shows:

| | Strategy | Just holding gold |
| --- | --- | --- |
| Return | +1,026% | +1,339% |
| Largest drawdown | 27% | 45% |
| Trades | 18, of which 12 won | 1 |

So the rule earned less than simply holding, and in exchange fell much less on the way. Look at the
trade list too: the last trade made more than half of the whole profit. Eighteen trades are not
much to judge a rule by.

Change the lengths on the **Inputs** tab and the report updates. Be careful with that: if you try
enough numbers, one of them will look great on the past by luck. A fair check is to choose the
numbers on one period and test them on another.

To test an intraday rule, pick `XAUUSD_M1` instead and choose any timeframe: DegenView builds the
longer candles from the minutes. Download more history first if you need it. The three months from
above make only about 1,700 hourly candles.

What the test does not know about:

- **The spread.** The data is bid prices. The 0.01% commission is a rough stand-in; set it to what
  your broker really charges.
- **Overnight financing.** Holding gold as a CFD usually costs something every night, which would
  take a good part off a trade that lasts years.
- **Sundays.** The short Sunday candles count as bars, so the 200-bar average spans fewer than 200
  full trading days.

A backtest describes the past. It is not a promise, and not advice to trade.

## Things to know

- Dukascopy's day starts at midnight UTC, so the daily data has a short Sunday candle: the first
  hours of the trading week.
- These are one bank's bid prices. Another broker's chart will differ a little.
- dukascopy-node is an independent project, not made or endorsed by Dukascopy, and meant for
  research and education. Check Dukascopy's terms before you use the data for anything else.
- Your data stays on your computer. It is not uploaded or synced.
