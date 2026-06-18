// pages/api/nifty.js
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=30, stale-while-revalidate=60");
  try {
    const r = await fetch(
      "https://query1.finance.yahoo.com/v8/finance/chart/%5ENSEI?interval=5m&range=1d",
      { headers: { "User-Agent": "Mozilla/5.0" } }
    );
    const j = await r.json();
    const meta = j?.chart?.result?.[0]?.meta ?? {};
    res.json({
      price:  +(meta.regularMarketPrice ?? 0).toFixed(2),
      change: +((( meta.regularMarketPrice - meta.chartPreviousClose) / meta.chartPreviousClose) * 100).toFixed(2),
      high:   +(meta.regularMarketDayHigh ?? 0).toFixed(2),
      low:    +(meta.regularMarketDayLow  ?? 0).toFixed(2),
    });
  } catch {
    res.json({ price: 0, change: 0, high: 0, low: 0 });
  }
}
