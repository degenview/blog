---
title: "Formula charts: ETH in bitcoin, the S&P 500 in gold, and more"
description: "Type arithmetic over markets and DegenView charts the result: ratios, spreads, premiums, baskets and your own holdings, with examples to copy."
date: 2026-12-10
tags: ["guides", "charts"]
draft: false
---

A price is usually in dollars. Often that is not the question you have. Is ETH gaining on bitcoin?
How many ounces of gold does the S&P 500 cost? Is bitcoin dearer on Coinbase than on Binance?

A formula chart answers these. You type arithmetic over markets, and DegenView draws the result as
candles, like any other market.

> **Release candidate.** Formula charts are in DegenView
> [v0.6.0-rc.50](https://github.com/degenview/degenview/releases/tag/v0.6.0-rc.50), not yet in a
> stable release. To be offered release candidates, choose **Release Candidate** in
> **Settings ▸ About**. No account or API key is needed for any example here.

## Type one

1. Press **⌘K** (Windows and Linux: **Ctrl+K**).
2. Type `ETHUSDT/BTCUSDT`.
3. Press **Return**. The one row listed is your formula.

![The symbol search listing a typed formula](../../assets/blog/formula-picker.webp)

That is the whole feature. The rest of this post is about what to type. The same text also works in
**Compare**, **Add Chart** and a watchlist's plus.

You can use `+`, `-`, `*`, `/`, `^` (power), parentheses and numbers, over up to 10 different
markets.

## One thing priced in another

Divide two prices and you get one measured in the other.

| Formula | What it shows |
| --- | --- |
| `ETHUSDT/BTCUSDT` | One ether, in bitcoin |
| `SOLUSDT/ETHUSDT` | One SOL, in ether |
| `BTCUSDT/YAHOO:GC=F` | Ounces of gold one bitcoin buys |
| `SPY/YAHOO:GC=F` | The S&P 500 fund, in gold |
| `AAPL/BTCUSDT` | One Apple share, in bitcoin |

A rising line means the first is doing better than the second, whatever the dollar does. Both can
fall in dollars while the ratio climbs.

![A daily chart of ether priced in bitcoin](../../assets/blog/formula-ratio.webp)

To turn a currency pair around, divide 1 by it. `1/YAHOO:EURUSD=X` is what one dollar costs in
euros.

## One stock against another

| Formula | What it shows |
| --- | --- |
| `NASDAQ:AAPL/NASDAQ:MSFT` | Apple against Microsoft |
| `NYSE:KO/NASDAQ:PEP` | Coca-Cola against PepsiCo |

Well-known US stocks and funds also work without the exchange: `AAPL/MSFT` and `SPY/QQQ` are
fine. Others, such as `KO`, need it. Without it, `KO/PEP` is read as a search for a trading pair.

## Premiums and spreads

Subtract two prices of the same thing and you see how far apart two places are.

| Formula | What it shows |
| --- | --- |
| `COINBASE:BTCUSD-BINANCE:BTCUSDT` | Coinbase's bitcoin price over Binance's |
| `KRAKEN:XBTUSD-COINBASE:BTCUSD` | Kraken against Coinbase |
| `(BINANCE:BTCUSDT.P/BINANCE:BTCUSDT-1)*100` | The perpetual future over spot, in percent |
| `(BITVAVO:BTCEUR*YAHOO:EURUSD=X/COINBASE:BTC-USD - 1)*100` | Bitcoin in euros against bitcoin in dollars, in percent |

These move around zero, and below it. That is expected.

![The perpetual future over spot, in percent, moving around zero](../../assets/blog/formula-premium.webp)

Read the first one with care: Binance's market is priced in USDT, not in dollars, so part of the gap
is the price of USDT itself.

After an exchange you can write a pair in one piece, as TradingView does: `COINBASE:BTCUSD`,
`KRAKEN:XBTUSD`, `OANDA:EURUSD`. The exchange's own spelling, such as `COINBASE:BTC-USD`, works too.

## Baskets and holdings

Add prices to make an index of your own.

**What your coins are worth.** Multiply each price by how much you hold:

```text
0.5*BTCUSDT+4*ETHUSDT+100*SOLUSDT
```

**An equal-weight basket.** Adding raw prices lets the most expensive coin decide everything. The
geometric mean gives each the same say, so a 10% move in any one moves the line equally:

```text
(BTCUSDT*ETHUSDT*SOLUSDT)^(1/3)
```

## The crypto market as a whole

The crypto market caps `TOTAL`, `TOTAL2` (without bitcoin) and `TOTAL3` (without bitcoin and ether)
work in formulas too.

| Formula | What it shows |
| --- | --- |
| `TOTAL3/TOTAL` | The share of the market that is neither bitcoin nor ether |
| `TOTAL2/BTCUSDT` | Everything but bitcoin, measured in bitcoins |

## How DegenView reads what you type

- A name without an exchange is a crypto market cap (`TOTAL2`), a well-known US stock or fund
  (`AAPL`, `SPY`), an index starting with `^` (`^GSPC`), or else a Binance market. `SOL` means
  `SOLUSDT`.
- Two coin names such as `BTC/ETH` or `SOL/BNB` are a trading pair, not a division. To divide one
  price by another, write full symbols: `ETHUSDT/BTCUSDT`.
- Some symbols contain `-` or `/` themselves, like `COINBASE:BTC-USD`. When you mean the sign,
  put a space before it: that always makes it arithmetic.
- A formula cannot start with a minus.

## What the candles are

The open is the formula of the opens, and the close is the formula of the closes. High and low need
a rule, because two markets do not reach their extremes at the same moment. DegenView follows
TradingView's daily rule: apply the formula to all the highs, then to all the lows, and take the
largest and smallest of those two, the open and the close.

An example with made-up numbers, for `ETH/BTC`:

| | Open | High | Low | Close |
| --- | --- | --- | --- | --- |
| ETH | 2,000 | 2,100 | 1,950 | 2,050 |
| BTC | 50,000 | 52,000 | 49,000 | 50,500 |
| **ETH ÷ BTC** | 0.04000 | 0.04059 | 0.03980 | 0.04059 |

Here the high is simply the close: ether's high divided by bitcoin's high gives only 0.04038. So read
the wicks of a formula as an estimate, not as prices that traded.

Three more rules:

- Weekly and monthly candles are the formula's daily candles put together.
- Only times where every market has a candle are drawn. With a stock in the formula you see the
  stock's trading hours, so `AAPL/BTCUSDT` has no weekends. A currency pair has none either.
- Volume is the markets' volumes added up. It mixes different units, so treat it as a rough sign
  of activity.

## Use it like any other market

**Watchlists.** Add a formula as a row. Its change is since the previous day's close.

**Alerts.** Right-click the chart to get told when the ratio crosses a level. Levels must be above
zero.

**Drawings and indicators.** Trend lines, moving averages and RSI work on a formula chart as usual.

**Pine Script.** `request.security` takes a formula as its symbol:

```pine
//@version=6
indicator("Ether in bitcoin")

ratio = request.security("BINANCE:ETHUSDT/BINANCE:BTCUSDT", timeframe.period, close)

plot(ratio, "ETH/BTC", color = color.orange)
plot(ta.sma(ratio, 50), "50-bar average", color = color.gray)
```

![The script plotting ether in bitcoin under a bitcoin chart](../../assets/blog/formula-pine.webp)

## Things to know

- A formula updates every little while. It does not tick with each trade.
- You cannot trade a formula, so paper trading does not take one. A ratio you like is two orders in
  two markets.
- A strategy can be backtested on a formula chart, but no exchange would fill those orders.
- For candles shorter than a day, TradingView says it works from one-minute data. DegenView does
  not, so wicks there can differ from TradingView's.
- On hourly candles a US stock's hour starts at half past, and is matched with the coin hour that
  starts 30 minutes later. Use daily candles when a stock meets a coin.
- A daily candle holds each market's own day: a US stock closes hours before a coin's day ends.
- Prediction markets and CoinMarketCap charts cannot be part of a formula.

The [documentation](https://docs.degenview.app/markets/formulas) has the same rules in short.
