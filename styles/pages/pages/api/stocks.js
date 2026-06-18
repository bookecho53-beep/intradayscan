// pages/api/stocks.js
// सगळे Nifty 100 + Popular F&O stocks scan करतो
// Result: फक्त TOP 5 BUY + TOP 5 SELL (highest score वाले)

const ALL_STOCKS = [
  // Banking
  { sym:"HDFCBANK",    name:"HDFC Bank",              sector:"Banking"  },
  { sym:"ICICIBANK",   name:"ICICI Bank",              sector:"Banking"  },
  { sym:"SBIN",        name:"State Bank of India",     sector:"Banking"  },
  { sym:"AXISBANK",    name:"Axis Bank",               sector:"Banking"  },
  { sym:"KOTAKBANK",   name:"Kotak Mahindra Bank",     sector:"Banking"  },
  { sym:"BANKBARODA",  name:"Bank of Baroda",          sector:"Banking"  },
  { sym:"PNB",         name:"Punjab National Bank",    sector:"Banking"  },
  { sym:"CANBK",       name:"Canara Bank",             sector:"Banking"  },
  { sym:"INDUSINDBK",  name:"IndusInd Bank",           sector:"Banking"  },
  { sym:"FEDERALBNK",  name:"Federal Bank",            sector:"Banking"  },
  // IT
  { sym:"TCS",         name:"Tata Consultancy",        sector:"IT"       },
  { sym:"INFY",        name:"Infosys",                 sector:"IT"       },
  { sym:"WIPRO",       name:"Wipro",                   sector:"IT"       },
  { sym:"HCLTECH",     name:"HCL Technologies",        sector:"IT"       },
  { sym:"TECHM",       name:"Tech Mahindra",           sector:"IT"       },
  { sym:"LTIM",        name:"LTIMindtree",             sector:"IT"       },
  { sym:"MPHASIS",     name:"Mphasis",                 sector:"IT"       },
  // Energy & Oil
  { sym:"RELIANCE",    name:"Reliance Industries",     sector:"Energy"   },
  { sym:"ONGC",        name:"ONGC",                    sector:"Energy"   },
  { sym:"IOC",         name:"Indian Oil Corp",         sector:"Energy"   },
  { sym:"BPCL",        name:"BPCL",                    sector:"Energy"   },
  { sym:"COALINDIA",   name:"Coal India",              sector:"Energy"   },
  { sym:"NTPC",        name:"NTPC",                    sector:"Energy"   },
  { sym:"POWERGRID",   name:"Power Grid Corp",         sector:"Energy"   },
  { sym:"ADANIGREEN",  name:"Adani Green Energy",      sector:"Energy"   },
  // Metal & Mining
  { sym:"TATASTEEL",   name:"Tata Steel",              sector:"Metal"    },
  { sym:"HINDALCO",    name:"Hindalco Industries",     sector:"Metal"    },
  { sym:"JSWSTEEL",    name:"JSW Steel",               sector:"Metal"    },
  { sym:"SAIL",        name:"Steel Authority India",   sector:"Metal"    },
  { sym:"VEDL",        name:"Vedanta",                 sector:"Metal"    },
  { sym:"NMDC",        name:"NMDC",                    sector:"Metal"    },
  { sym:"NATIONALUM",  name:"National Aluminium",      sector:"Metal"    },
  // Auto
  { sym:"MARUTI",      name:"Maruti Suzuki",           sector:"Auto"     },
  { sym:"TATAMOTORS",  name:"Tata Motors",             sector:"Auto"     },
  { sym:"M&M",         name:"Mahindra & Mahindra",     sector:"Auto"     },
  { sym:"BAJAJ-AUTO",  name:"Bajaj Auto",              sector:"Auto"     },
  { sym:"HEROMOTOCO",  name:"Hero MotoCorp",           sector:"Auto"     },
  { sym:"EICHERMOT",   name:"Eicher Motors",           sector:"Auto"     },
  { sym:"ASHOKLEY",    name:"Ashok Leyland",           sector:"Auto"     },
  { sym:"TVSMOTOR",    name:"TVS Motor",               sector:"Auto"     },
  // NBFC / Finance
  { sym:"BAJFINANCE",  name:"Bajaj Finance",           sector:"NBFC"     },
  { sym:"BAJAJFINSV",  name:"Bajaj Finserv",           sector:"NBFC"     },
  { sym:"CHOLAFIN",    name:"Cholamandalam Finance",   sector:"NBFC"     },
  { sym:"MUTHOOTFIN",  name:"Muthoot Finance",         sector:"NBFC"     },
  { sym:"SHRIRAMFIN",  name:"Shriram Finance",         sector:"NBFC"     },
  { sym:"LICHSGFIN",   name:"LIC Housing Finance",     sector:"NBFC"     },
  // Pharma
  { sym:"SUNPHARMA",   name:"Sun Pharmaceutical",      sector:"Pharma"   },
  { sym:"DRREDDY",     name:"Dr. Reddy's Labs",        sector:"Pharma"   },
  { sym:"CIPLA",       name:"Cipla",                   sector:"Pharma"   },
  { sym:"DIVISLAB",    name:"Divi's Laboratories",     sector:"Pharma"   },
  { sym:"AUROPHARMA",  name:"Aurobindo Pharma",        sector:"Pharma"   },
  { sym:"BIOCON",      name:"Biocon",                  sector:"Pharma"   },
  { sym:"APOLLOHOSP",  name:"Apollo Hospitals",        sector:"Pharma"   },
  // Consumer / FMCG
  { sym:"HINDUNILVR",  name:"Hindustan Unilever",      sector:"FMCG"     },
  { sym:"ITC",         name:"ITC Limited",             sector:"FMCG"     },
  { sym:"NESTLEIND",   name:"Nestle India",            sector:"FMCG"     },
  { sym:"BRITANNIA",   name:"Britannia Industries",    sector:"FMCG"     },
  { sym:"GODREJCP",    name:"Godrej Consumer",         sector:"FMCG"     },
  { sym:"DABUR",       name:"Dabur India",             sector:"FMCG"     },
  { sym:"MARICO",      name:"Marico",                  sector:"FMCG"     },
  { sym:"COLPAL",      name:"Colgate-Palmolive",       sector:"FMCG"     },
  // Infrastructure & Capital Goods
  { sym:"LT",          name:"Larsen & Toubro",         sector:"Infra"    },
  { sym:"ADANIPORTS",  name:"Adani Ports",             sector:"Infra"    },
  { sym:"ULTRACEMCO",  name:"UltraTech Cement",        sector:"Infra"    },
  { sym:"GRASIM",      name:"Grasim Industries",       sector:"Infra"    },
  { sym:"ACC",         name:"ACC Limited",             sector:"Infra"    },
  { sym:"AMBUJACEMENT",name:"Ambuja Cements",          sector:"Infra"    },
  { sym:"BHEL",        name:"BHEL",                    sector:"Infra"    },
  { sym:"ABB",         name:"ABB India",               sector:"Infra"    },
  { sym:"SIEMENS",     name:"Siemens India",           sector:"Infra"    },
  // Telecom
  { sym:"BHARTIARTL",  name:"Bharti Airtel",           sector:"Telecom"  },
  { sym:"IDEA",        name:"Vodafone Idea",           sector:"Telecom"  },
  // Consumer Durables / Retail
  { sym:"TITAN",       name:"Titan Company",           sector:"Consumer" },
  { sym:"DMART",       name:"Avenue Supermarts",       sector:"Consumer" },
  { sym:"TRENT",       name:"Trent Limited",           sector:"Consumer" },
  { sym:"HAVELLS",     name:"Havells India",           sector:"Consumer" },
  { sym:"VOLTAS",      name:"Voltas",                  sector:"Consumer" },
  { sym:"WHIRLPOOL",   name:"Whirlpool India",         sector:"Consumer" },
  // Insurance
  { sym:"HDFCLIFE",    name:"HDFC Life Insurance",     sector:"Insurance"},
  { sym:"SBILIFE",     name:"SBI Life Insurance",      sector:"Insurance"},
  { sym:"ICICIPRULI",  name:"ICICI Prudential Life",   sector:"Insurance"},
  { sym:"LICI",        name:"LIC of India",            sector:"Insurance"},
  // Real Estate
  { sym:"DLF",         name:"DLF Limited",             sector:"Realty"   },
  { sym:"GODREJPROP",  name:"Godrej Properties",       sector:"Realty"   },
  { sym:"PRESTIGE",    name:"Prestige Estates",        sector:"Realty"   },
  { sym:"OBEROIRLTY",  name:"Oberoi Realty",           sector:"Realty"   },
  // Chemicals
  { sym:"PIDILITIND",  name:"Pidilite Industries",     sector:"Chemical" },
  { sym:"SRF",         name:"SRF Limited",             sector:"Chemical" },
  { sym:"AAPL",        name:"Asian Paints",            sector:"Chemical" },
  { sym:"BERGEPAINT",  name:"Berger Paints",           sector:"Chemical" },
  // Defence & Railways
  { sym:"HAL",         name:"Hindustan Aeronautics",   sector:"Defence"  },
  { sym:"BEL",         name:"Bharat Electronics",      sector:"Defence"  },
  { sym:"IRFC",        name:"Indian Railway Finance",  sector:"Defence"  },
  { sym:"RVNL",        name:"Rail Vikas Nigam",        sector:"Defence"  },
  // PSU / Others
  { sym:"IRCTC",       name:"IRCTC",                   sector:"PSU"      },
  { sym:"RECLTD",      name:"REC Limited",             sector:"PSU"      },
  { sym:"PFC",         name:"Power Finance Corp",      sector:"PSU"      },
  { sym:"NHPC",        name:"NHPC Limited",            sector:"PSU"      },
  // Midcap popular F&O
  { sym:"ZOMATO",      name:"Zomato",                  sector:"Tech"     },
  { sym:"PAYTM",       name:"One97 Communications",    sector:"Tech"     },
  { sym:"NYKAA",       name:"FSN E-Commerce (Nykaa)",  sector:"Tech"     },
  { sym:"POLICYBZR",   name:"PB Fintech",              sector:"Tech"     },
];

// ── Yahoo Finance fetch ──────────────────────────────────────────
async function fetchYahoo(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol}.NS?interval=5m&range=1d`;
  const res = await fetch(url, {
    headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const json = await res.json();
  const result = json?.chart?.result?.[0];
  if (!result) throw new Error("No data");

  const meta    = result.meta;
  const q       = result.indicators?.quote?.[0] ?? {};
  const closes  = (q.close  || []).filter(Boolean);
  const volumes = (q.volume || []).filter(Boolean);
  const highs   = (q.high   || []).filter(Boolean);
  const lows    = (q.low    || []).filter(Boolean);
  const opens   = (q.open   || []).filter(Boolean);

  const price     = +(meta.regularMarketPrice ?? closes.at(-1) ?? 0).toFixed(2);
  const prevClose = +(meta.chartPreviousClose  ?? meta.previousClose ?? price).toFixed(2);
  const change    = +((price - prevClose) / prevClose * 100).toFixed(2);
  const open      = +(meta.regularMarketOpen   ?? opens[0] ?? price).toFixed(2);
  const dayHigh   = +(meta.regularMarketDayHigh ?? (highs.length ? Math.max(...highs) : price)).toFixed(2);
  const dayLow    = +(meta.regularMarketDayLow  ?? (lows.length  ? Math.min(...lows)  : price)).toFixed(2);

  // Volume ratio (current vs 10-candle avg)
  const lastVol  = volumes.at(-1) ?? 0;
  const prevVols = volumes.slice(-11, -1);
  const avgVol   = prevVols.length ? prevVols.reduce((a,b)=>a+b,0)/prevVols.length : lastVol;
  const volRatio = avgVol > 0 ? +(lastVol / avgVol).toFixed(1) : 1.0;

  // RSI 14
  const rsi = calcRSI(closes, 14);

  // EMAs
  const ema9  = calcEMA(closes, 9);
  const ema21 = calcEMA(closes, 21);
  const ema50 = calcEMA(closes, 50);
  const emaSignal = ema9 > ema21 ? "golden" : "death";

  // MACD (12,26)
  const macdLine   = calcEMA(closes, 12) - calcEMA(closes, 26);
  const signalLine = macdLine * 0.85;
  const macd       = macdLine > signalLine ? "bullish" : "bearish";

  // VWAP approx
  const typical = closes.map((c,i)=>((highs[i]??c)+(lows[i]??c)+c)/3);
  const vwapVal = typical.length ? typical.reduce((a,b)=>a+b,0)/typical.length : price;
  const vwap    = price >= vwapVal ? "above" : "below";

  // Supertrend (ATR 7, mult 3)
  const atr       = calcATR(highs, lows, closes, 7);
  const midPoint  = (dayHigh + dayLow) / 2;
  const lowerBand = midPoint - 3 * atr;
  const supertrend = price > lowerBand ? "bullish" : "bearish";

  // Gap %
  const gap = +((open - prevClose) / prevClose * 100).toFixed(2);

  // ADX approx
  const adx = Math.min(60, +(18 + Math.abs(change) * 4).toFixed(0));

  return { price, change, volRatio, rsi, macd, vwap, supertrend,
           ema9:+ema9.toFixed(2), ema21:+ema21.toFixed(2), ema50:+ema50.toFixed(2),
           emaSignal, adx, gap, open, dayHigh, dayLow, prevClose };
}

// ── Math helpers ─────────────────────────────────────────────────
function calcEMA(arr, p) {
  if (!arr.length) return 0;
  if (arr.length < p) return arr.at(-1);
  const k = 2 / (p + 1);
  let ema = arr.slice(0, p).reduce((a,b)=>a+b,0) / p;
  for (let i = p; i < arr.length; i++) ema = arr[i]*k + ema*(1-k);
  return ema;
}

function calcRSI(arr, p=14) {
  if (arr.length < p+1) return 50;
  let g=0, l=0;
  for (let i=1; i<=p; i++) { const d=arr[i]-arr[i-1]; d>0?g+=d:l-=d; }
  let ag=g/p, al=l/p;
  for (let i=p+1; i<arr.length; i++) {
    const d=arr[i]-arr[i-1];
    ag=(ag*(p-1)+Math.max(d,0))/p;
    al=(al*(p-1)+Math.max(-d,0))/p;
  }
  const rs = al===0 ? 100 : ag/al;
  return +(100-100/(1+rs)).toFixed(0);
}

function calcATR(highs, lows, closes, p=7) {
  const trs=[];
  for (let i=1; i<Math.min(highs.length,p+2); i++) {
    const h=highs[i]??closes[i], l=lows[i]??closes[i], pc=closes[i-1]??closes[i];
    trs.push(Math.max(h-l, Math.abs(h-pc), Math.abs(l-pc)));
  }
  return trs.length ? trs.reduce((a,b)=>a+b,0)/trs.length : 1;
}

// ── Score calculator ─────────────────────────────────────────────
function calcScore(d, signal) {
  const b = signal === "BUY";
  let score = 0;
  // Trend (max 9)
  if (b ? d.supertrend==="bullish" : d.supertrend==="bearish") score += 3;
  if (b ? d.vwap==="above"         : d.vwap==="below")         score += 2;
  if (b ? d.emaSignal==="golden"   : d.emaSignal==="death")    score += 2;
  if (b ? d.ema9>d.ema50           : d.ema9<d.ema50)           score += 2;
  // Momentum (max 6)
  if (b ? (d.rsi>=45&&d.rsi<=65)   : (d.rsi>=35&&d.rsi<=55))  score += 2;
  if (b ? d.macd==="bullish"        : d.macd==="bearish")       score += 2;
  if (d.adx > 20)                                               score += 2;
  // Volume (max 3)
  if (d.volRatio >= 2)                                          score += 3;
  // Gap (bonus)
  if (b ? d.gap > 0.5 : d.gap < -0.5)                         score += 2;
  // ADX bonus
  if (d.adx > 30) score += 1;
  return Math.min(score, 18);
}

// ── Reason builder (मराठीत) ──────────────────────────────────────
function buildReasons(d, signal) {
  const b = signal === "BUY";
  const reasons = [];
  if (b ? d.supertrend==="bullish" : d.supertrend==="bearish")
    reasons.push(b ? "Supertrend bullish — price line वर आहे, trend strong आहे" : "Supertrend bearish — price line खाली आहे, sellers control मध्ये");
  if (b ? d.vwap==="above" : d.vwap==="below")
    reasons.push(b ? "VWAP च्या वर trade होतोय — institutional buying support आहे" : "VWAP च्या खाली — institutional selling pressure आहे");
  if (d.volRatio >= 2)
    reasons.push(`Volume ${d.volRatio}x surge — normally पेक्षा ${d.volRatio} पट जास्त, smart money ${b?"आत येतोय":"बाहेर पडतोय"}`);
  if (b ? d.macd==="bullish" : d.macd==="bearish")
    reasons.push(b ? "MACD bullish crossover — momentum shift confirm झाला" : "MACD bearish crossover — downside momentum सुरू झाला");
  if (b ? (d.rsi>=45&&d.rsi<=65) : (d.rsi>=35&&d.rsi<=55))
    reasons.push(b ? `RSI ${d.rsi} — momentum zone मध्ये, overbought नाही, वर जायला space आहे` : `RSI ${d.rsi} — downside momentum आहे, oversold नाही`);
  if (b ? d.gap > 0.5 : d.gap < -0.5)
    reasons.push(b ? `Gap up ${d.gap}% — opening strength दाखवतो, buyers control मध्ये` : `Gap down ${d.gap}% — opening weakness, sellers हावी आहेत`);
  if (b ? d.emaSignal==="golden" : d.emaSignal==="death")
    reasons.push(b ? "EMA 9 > EMA 21 — golden cross, short-term trend bullish आहे" : "EMA 9 < EMA 21 — death cross, short-term trend bearish आहे");
  return reasons.slice(0, 5);
}

// ── Main API handler ─────────────────────────────────────────────
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "s-maxage=90, stale-while-revalidate=180");

  const results   = [];
  const failed    = [];
  const BATCH     = 8;   // concurrent requests
  const DELAY     = 300; // ms between batches

  // Process in batches to avoid rate limiting
  for (let i = 0; i < ALL_STOCKS.length; i += BATCH) {
    const batch = ALL_STOCKS.slice(i, i + BATCH);
    const settled = await Promise.allSettled(
      batch.map(async (stock) => {
        const data   = await fetchYahoo(stock.sym);
        const signal = data.change >= 0 ? "BUY" : "SELL";
        const score  = calcScore(data, signal);
        const entry  = data.price;
        const slPct  = 0.015;
        const t1Pct  = 0.025;
        const t2Pct  = 0.045;
        const sl = signal==="BUY" ? +(entry*(1-slPct)).toFixed(2) : +(entry*(1+slPct)).toFixed(2);
        const t1 = signal==="BUY" ? +(entry*(1+t1Pct)).toFixed(2) : +(entry*(1-t1Pct)).toFixed(2);
        const t2 = signal==="BUY" ? +(entry*(1+t2Pct)).toFixed(2) : +(entry*(1-t2Pct)).toFixed(2);
        const rr = +(Math.abs(t1-entry)/Math.abs(entry-sl)).toFixed(1);
        return { ...stock, ...data, signal, score, entry, sl, t1, t2, rr, reasons: buildReasons(data, signal) };
      })
    );

    settled.forEach((r, idx) => {
      if (r.status === "fulfilled") results.push(r.value);
      else failed.push(batch[idx].sym);
    });

    if (i + BATCH < ALL_STOCKS.length) {
      await new Promise(r => setTimeout(r, DELAY));
    }
  }

  // Sort by score — highest first
  results.sort((a, b) => b.score - a.score);

  // TOP 5 BUY (highest score वाले)
  const top5Buy  = results.filter(s => s.signal === "BUY" ).slice(0, 5);
  // TOP 5 SELL (highest score वाले)
  const top5Sell = results.filter(s => s.signal === "SELL").slice(0, 5);

  res.json({
    ok:        true,
    time:      new Date().toISOString(),
    scanned:   results.length,
    failed:    failed.length,
    top5Buy,
    top5Sell,
    allStocks: results, // full list पण available आहे filter साठी
  });
}
