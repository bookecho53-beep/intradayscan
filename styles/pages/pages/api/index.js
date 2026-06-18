import { useState, useEffect, useCallback } from "react";
import Head from "next/head";

const C = {
  bg:"#0B0F19", surface:"#111827", card:"#161D2F", border:"#1E2A3A",
  accent:"#00D4AA", accentD:"#00D4AA18",
  buy:"#00C896", buyD:"#00C89615",
  sell:"#F05252", sellD:"#F0525215",
  warn:"#F59E0B", warnD:"#F59E0B12",
  muted:"#4B6280", sub:"#8A9BB0", text:"#E2EAF4",
};

const Stars = ({ score }) => {
  const n = score>=17?5:score>=14?4:score>=11?3:score>=7?2:score>=3?1:0;
  return <span style={{fontSize:13,letterSpacing:1}}>{[1,2,3,4,5].map(i=><span key={i} style={{color:i<=n?C.warn:C.border}}>★</span>)}</span>;
};

const ScoreBar = ({ score }) => {
  const pct = Math.round((score/18)*100);
  const col = score>=15?C.buy:score>=10?C.accent:score>=6?C.warn:C.sell;
  return (
    <div style={{display:"flex",alignItems:"center",gap:8}}>
      <div style={{flex:1,height:5,background:C.border,borderRadius:3,overflow:"hidden"}}>
        <div style={{width:`${pct}%`,height:"100%",background:col,borderRadius:3,transition:"width .4s"}}/>
      </div>
      <span style={{fontSize:11,color:col,fontWeight:700,minWidth:34}}>{score}/18</span>
    </div>
  );
};

const Badge = ({ sig }) => {
  const b = sig==="BUY";
  return <span style={{fontSize:10,fontWeight:700,padding:"3px 10px",borderRadius:99,background:b?C.buyD:C.sellD,color:b?C.buy:C.sell,border:`1px solid ${b?C.buy+"55":C.sell+"55"}`,letterSpacing:.5}}>{sig}</span>;
};

const SectorTag = ({ sector }) => {
  const map={Metal:"#7C6FF7",Banking:"#3B9EE8",IT:"#00C896",Energy:"#F59E0B",NBFC:"#F05252",Pharma:"#A78BFA",Consumer:"#F97316",Auto:"#06B6D4",FMCG:"#84CC16",Infra:"#FB923C",Telecom:"#38BDF8",Insurance:"#C084FC",Realty:"#F472B6",Chemical:"#34D399",Defence:"#60A5FA",PSU:"#94A3B8",Tech:"#A78BFA"};
  const col=map[sector]||C.muted;
  return <span style={{fontSize:10,color:col,background:col+"18",padding:"2px 7px",borderRadius:4,fontWeight:500}}>{sector}</span>;
};

// ── Stock Detail Modal ──────────────────────────────────────────────
function StockModal({ s, onClose, onAddJournal }) {
  const b = s.signal==="BUY";
  const col = b?C.buy:C.sell;
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"#000d",zIndex:50,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:18,padding:24,width:"100%",maxWidth:500,maxHeight:"90vh",overflowY:"auto"}}>

        {/* Header */}
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:18}}>
          <div>
            <div style={{display:"flex",gap:8,alignItems:"center",marginBottom:4,flexWrap:"wrap"}}>
              <span style={{fontSize:20,fontWeight:700}}>{s.sym}</span>
              <Badge sig={s.signal}/>
              <SectorTag sector={s.sector}/>
            </div>
            <span style={{fontSize:12,color:C.sub}}>{s.name}</span>
          </div>
          <button onClick={onClose} style={{background:C.border,border:"none",color:C.sub,borderRadius:8,padding:"4px 10px",cursor:"pointer"}}>✕</button>
        </div>

        {/* Price */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:14}}>
          {[{l:"CMP",v:`₹${s.price?.toLocaleString("en-IN")}`,c:C.text},{l:"Change",v:`${s.change>0?"+":""}${s.change}%`,c:s.change>0?C.buy:C.sell},{l:"Volume",v:`${s.volRatio}x`,c:C.warn},{l:"RSI",v:s.rsi,c:s.rsi>65?C.sell:s.rsi<35?C.buy:C.text}].map(({l,v,c})=>(
            <div key={l} style={{background:C.surface,borderRadius:8,padding:"8px 10px"}}>
              <div style={{fontSize:9,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:3}}>{l}</div>
              <div style={{fontSize:14,fontWeight:600,color:c}}>{v}</div>
            </div>
          ))}
        </div>

        {/* Score */}
        <div style={{background:C.surface,borderRadius:10,padding:"12px 14px",marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
            <span style={{fontSize:12,fontWeight:600}}>Confirmation Score</span>
            <Stars score={s.score}/>
          </div>
          <ScoreBar score={s.score}/>
          <div style={{marginTop:8,fontSize:11,color:C.muted}}>
            {s.score>=15?"✅ A+ Setup — strong trade आहे":s.score>=12?"🟡 Good Setup — trade घेता येईल":s.score>=8?"🟠 Moderate — half position घे":"🔴 Weak — skip करा"}
          </div>
        </div>

        {/* Reasons */}
        {s.reasons?.length>0&&(
          <div style={{background:col+"0F",border:`1px solid ${col}22`,borderRadius:10,padding:"12px 14px",marginBottom:12}}>
            <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:8}}>📢 Signal कारण — मराठीत</div>
            {s.reasons.map((r,i)=>(
              <div key={i} style={{display:"flex",gap:8,marginBottom:6,alignItems:"flex-start"}}>
                <div style={{width:6,height:6,borderRadius:"50%",background:col,flexShrink:0,marginTop:4}}/>
                <span style={{fontSize:12,color:C.sub,lineHeight:1.6}}>{r}</span>
              </div>
            ))}
          </div>
        )}

        {/* Indicators */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:12}}>
          {[
            {l:"Supertrend",v:s.supertrend==="bullish"?"Bullish ↑":"Bearish ↓",ok:(b&&s.supertrend==="bullish")||(!b&&s.supertrend==="bearish")},
            {l:"MACD",v:s.macd==="bullish"?"Bullish Cross":"Bearish Cross",ok:(b&&s.macd==="bullish")||(!b&&s.macd==="bearish")},
            {l:"VWAP",v:s.vwap==="above"?"Price वर":"Price खाली",ok:(b&&s.vwap==="above")||(!b&&s.vwap==="below")},
            {l:"EMA Cross",v:s.emaSignal==="golden"?"Golden ✓":"Death ✗",ok:(b&&s.emaSignal==="golden")||(!b&&s.emaSignal==="death")},
          ].map(({l,v,ok})=>(
            <div key={l} style={{background:ok?col+"12":C.border+"33",border:`1px solid ${ok?col+"44":C.border}`,borderRadius:8,padding:"8px 10px"}}>
              <div style={{fontSize:10,color:C.muted,marginBottom:2}}>{l}</div>
              <div style={{fontSize:12,fontWeight:500,color:ok?col:C.sub}}>{v}</div>
            </div>
          ))}
        </div>

        {/* Day range bar */}
        <div style={{background:C.surface,borderRadius:10,padding:"10px 14px",marginBottom:12}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:11,marginBottom:5}}>
            <span style={{color:C.sell}}>Low ₹{s.dayLow}</span>
            <span style={{color:C.sub}}>Open ₹{s.open}</span>
            <span style={{color:C.buy}}>High ₹{s.dayHigh}</span>
          </div>
          <div style={{height:6,background:C.border,borderRadius:3,overflow:"hidden"}}>
            {s.dayHigh>s.dayLow&&<div style={{width:`${((s.price-s.dayLow)/(s.dayHigh-s.dayLow))*100}%`,height:"100%",background:`linear-gradient(90deg,${C.sell},${C.warn},${C.buy})`,borderRadius:3}}/>}
          </div>
        </div>

        {/* Trade levels */}
        <div style={{background:b?C.buyD:C.sellD,border:`1px solid ${col}33`,borderRadius:10,padding:"12px 14px",marginBottom:14}}>
          <div style={{fontSize:11,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:10}}>Trade Levels</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
            {[{l:"Entry",v:`₹${s.entry}`,c:C.text},{l:"Target 1",v:`₹${s.t1}`,c:C.buy},{l:"Target 2",v:`₹${s.t2}`,c:C.buy},{l:"Stoploss",v:`₹${s.sl}`,c:C.sell}].map(({l,v,c})=>(
              <div key={l}><div style={{fontSize:9,color:C.muted,marginBottom:2}}>{l}</div><div style={{fontSize:13,fontWeight:600,color:c}}>{v}</div></div>
            ))}
          </div>
          <div style={{marginTop:10,paddingTop:10,borderTop:`1px solid ${C.border}`,fontSize:12,color:C.sub}}>
            R:R = 1:{s.rr} · ADX: {s.adx} · Gap: {s.gap>0?"+":""}{s.gap}%
          </div>
        </div>

        <button onClick={()=>{onAddJournal(s);onClose();}} style={{width:"100%",padding:"11px",background:col,border:"none",color:"#000",borderRadius:10,fontSize:13,fontWeight:700,cursor:"pointer"}}>
          + Trade Journal मध्ये Add करा
        </button>
      </div>
    </div>
  );
}

// ── Risk Calculator ──────────────────────────────────────────────
function RiskCalc({ onClose }) {
  const [cap,setCap]=useState("100000");
  const [entry,setEntry]=useState("500");
  const [sl,setSl]=useState("490");
  const [rp,setRp]=useState("2");
  const C2=parseFloat(cap)||0,E=parseFloat(entry)||0,S=parseFloat(sl)||0,R=parseFloat(rp)||2;
  const maxRisk=C2*(R/100),slDist=Math.abs(E-S),qty=slDist>0?Math.floor(maxRisk/slDist):0;
  const t1=slDist>0?+(E+slDist*1.5).toFixed(2):0, t2=slDist>0?+(E+slDist*2.5).toFixed(2):0;
  const F=({label,val,set,pre})=>(
    <div><div style={{fontSize:11,color:C.muted,marginBottom:4}}>{label}</div>
    <div style={{display:"flex",alignItems:"center",background:C.surface,border:`1px solid ${C.border}`,borderRadius:8}}>
      {pre&&<span style={{padding:"0 10px",color:C.muted,fontSize:13}}>{pre}</span>}
      <input value={val} onChange={e=>set(e.target.value)} style={{flex:1,background:"transparent",border:"none",outline:"none",color:C.text,fontSize:14,padding:"10px 12px",fontFamily:"monospace"}}/>
    </div></div>
  );
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"#000d",zIndex:50,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:20,width:"100%",maxWidth:420}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          <span style={{fontSize:15,fontWeight:600}}>⚖ Position Size Calculator</span>
          <button onClick={onClose} style={{background:C.border,border:"none",color:C.sub,borderRadius:8,padding:"4px 10px",cursor:"pointer"}}>✕</button>
        </div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
          <F label="Capital (₹)" val={cap} set={setCap} pre="₹"/>
          <F label="Risk %" val={rp} set={setRp} pre="%"/>
          <F label="Entry Price" val={entry} set={setEntry} pre="₹"/>
          <F label="Stoploss" val={sl} set={setSl} pre="₹"/>
        </div>
        {qty>0&&(
          <div style={{background:C.buyD,border:`1px solid ${C.buy}33`,borderRadius:10,padding:14}}>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
              {[{l:"Quantity",v:`${qty} shares`,c:C.accent,big:true},{l:"Investment",v:`₹${(qty*E).toLocaleString("en-IN")}`,c:C.text},{l:"Max Loss",v:`₹${(qty*slDist).toFixed(0)}`,c:C.sell},{l:"Max Profit",v:`₹${(qty*(t1-E)).toFixed(0)}`,c:C.buy},{l:"Target 1",v:`₹${t1}`,c:C.buy},{l:"Target 2",v:`₹${t2}`,c:C.buy}].map(({l,v,c,big})=>(
                <div key={l} style={{background:C.surface,borderRadius:8,padding:10}}>
                  <div style={{fontSize:10,color:C.muted,marginBottom:2}}>{l}</div>
                  <div style={{fontSize:big?18:14,fontWeight:big?700:600,color:c}}>{v}</div>
                </div>
              ))}
            </div>
            <div style={{marginTop:10,fontSize:12,color:C.sub,textAlign:"center"}}>R:R = 1:{slDist>0?((t1-E)/slDist).toFixed(1):"-"} · Max risk: ₹{maxRisk.toLocaleString("en-IN")}</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Confirmation Checker ─────────────────────────────────────────
function ConfirmChecker({ onClose }) {
  const layers=[
    {name:"Trend",col:"#3B9EE8",items:[{l:"Supertrend Bullish",w:"Price line वर",pts:3},{l:"EMA 9 > EMA 21",w:"Golden cross",pts:2},{l:"Price > VWAP",w:"Institutional level",pts:2},{l:"Higher Highs/Lows",w:"Uptrend structure",pts:1}]},
    {name:"Momentum",col:"#F59E0B",items:[{l:"RSI 45–65",w:"Momentum zone",pts:2},{l:"MACD Bullish",w:"Momentum shift",pts:2},{l:"ADX > 20",w:"Trend strength",pts:2}]},
    {name:"Volume",col:"#00C896",items:[{l:"Volume 2x+ Surge",w:"Smart money confirm",pts:3},{l:"Up > Down Volume",w:"Buying pressure",pts:1}]},
    {name:"Candle",col:"#A78BFA",items:[{l:"Bullish Engulfing",w:"Buyer control",pts:1},{l:"ORB Breakout",w:"9:15–9:30 high break",pts:2}]},
  ];
  const [ticked,setTicked]=useState({});
  const total=Object.values(ticked).reduce((a,b)=>a+b,0);
  const max=layers.flatMap(l=>l.items).reduce((a,c)=>a+c.pts,0);
  const v=total>=15?{t:"A+ Setup 🔥",c:C.buy,d:"Full position घे — maximum confirmation"}
         :total>=12?{t:"Strong Signal ✅",c:C.accent,d:"Trade घेता येईल"}
         :total>=8 ?{t:"Moderate ⚠️",c:C.warn,d:"Half qty घे, risk कमी ठेव"}
                   :{t:"Skip करा ❌",c:C.sell,d:"Confirmations कमी आहेत"};
  return (
    <div onClick={onClose} style={{position:"fixed",inset:0,background:"#000d",zIndex:50,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div onClick={e=>e.stopPropagation()} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:16,padding:20,width:"100%",maxWidth:460,maxHeight:"90vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
          <span style={{fontSize:15,fontWeight:600}}>✓ Confirmation Checker</span>
          <button onClick={onClose} style={{background:C.border,border:"none",color:C.sub,borderRadius:8,padding:"4px 10px",cursor:"pointer"}}>✕</button>
        </div>
        <div style={{background:v.c+"18",border:`1px solid ${v.c}44`,borderRadius:10,padding:"12px 14px",marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div><div style={{fontSize:14,fontWeight:600,color:v.c}}>{v.t}</div><div style={{fontSize:11,color:C.sub,marginTop:2}}>{v.d}</div></div>
            <div style={{fontSize:24,fontWeight:700,color:v.c}}>{total}<span style={{fontSize:13,color:C.muted}}>/{max}</span></div>
          </div>
          <div style={{marginTop:8,height:6,background:C.border,borderRadius:3,overflow:"hidden"}}>
            <div style={{width:`${(total/max)*100}%`,height:"100%",background:v.c,borderRadius:3,transition:"width .3s"}}/>
          </div>
        </div>
        {layers.map(layer=>(
          <div key={layer.name} style={{marginBottom:12}}>
            <div style={{fontSize:10,color:layer.col,textTransform:"uppercase",letterSpacing:.5,fontWeight:600,marginBottom:6}}>{layer.name}</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6}}>
              {layer.items.map(c=>{
                const on=!!ticked[c.l];
                return (
                  <div key={c.l} onClick={()=>setTicked(t=>on?(({[c.l]:_,...r})=>r)(t):{...t,[c.l]:c.pts})}
                    style={{background:on?C.buy+"18":C.surface,border:`1px solid ${on?C.buy+"55":C.border}`,borderRadius:8,padding:"8px 10px",cursor:"pointer",display:"flex",gap:8,alignItems:"flex-start",transition:"all .15s"}}>
                    <div style={{width:16,height:16,borderRadius:4,border:`1.5px solid ${on?C.buy:C.muted}`,background:on?C.buy:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1,fontSize:10,color:"#000",fontWeight:700}}>{on?"✓":""}</div>
                    <div><div style={{fontSize:11,fontWeight:500,color:on?C.buy:C.text}}>{c.l}</div><div style={{fontSize:10,color:C.muted}}>{c.w} · +{c.pts}pts</div></div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        <button onClick={()=>setTicked({})} style={{width:"100%",marginTop:4,padding:8,background:C.surface,border:`1px solid ${C.border}`,color:C.sub,borderRadius:8,fontSize:12,cursor:"pointer"}}>Reset करा</button>
      </div>
    </div>
  );
}

// ── Stock Row ──────────────────────────────────────────────────────
function StockRow({ s, rank, onClick }) {
  const b = s.signal==="BUY";
  const col = b?C.buy:C.sell;
  return (
    <div onClick={onClick}
      style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px",cursor:"pointer",display:"flex",alignItems:"center",gap:12,transition:"border-color .15s,transform .1s"}}
      onMouseEnter={e=>{e.currentTarget.style.borderColor=col+"77";e.currentTarget.style.transform="translateY(-1px)";}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor=C.border;e.currentTarget.style.transform="translateY(0)";}}>

      {/* Rank */}
      <div style={{width:28,height:28,borderRadius:"50%",background:rank===1?C.warn+"22":C.surface,border:`1px solid ${rank===1?C.warn:C.border}`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:700,color:rank===1?C.warn:C.muted,flexShrink:0}}>
        {rank}
      </div>

      {/* Signal bar */}
      <div style={{width:4,height:42,borderRadius:2,background:col,flexShrink:0}}/>

      {/* Info */}
      <div style={{flex:1,minWidth:0}}>
        <div style={{display:"flex",gap:6,alignItems:"center",marginBottom:5,flexWrap:"wrap"}}>
          <span style={{fontSize:14,fontWeight:700}}>{s.sym}</span>
          <Badge sig={s.signal}/>
          <SectorTag sector={s.sector}/>
          {s.volRatio>=2&&<span style={{fontSize:10,color:C.warn,background:C.warnD,padding:"2px 6px",borderRadius:4,fontWeight:600}}>🔥 {s.volRatio}x</span>}
        </div>
        <ScoreBar score={s.score}/>
      </div>

      {/* Price */}
      <div style={{textAlign:"right",flexShrink:0}}>
        <div style={{fontSize:15,fontWeight:700}}>₹{s.price?.toLocaleString("en-IN")}</div>
        <div style={{fontSize:12,color:s.change>0?C.buy:C.sell,fontWeight:600}}>{s.change>0?"+":""}{s.change}%</div>
      </div>

      {/* RSI */}
      <div style={{textAlign:"center",flexShrink:0,minWidth:36}}>
        <div style={{fontSize:9,color:C.muted,marginBottom:2}}>RSI</div>
        <div style={{fontSize:13,fontWeight:600,color:s.rsi>65?C.sell:s.rsi<35?C.buy:C.text}}>{s.rsi}</div>
      </div>

      <Stars score={s.score}/>
      <span style={{color:C.muted,fontSize:14}}>›</span>
    </div>
  );
}

// ── Main ────────────────────────────────────────────────────────────
export default function Home() {
  const [data,     setData]     = useState(null);
  const [nifty,    setNifty]    = useState(null);
  const [loading,  setLoading]  = useState(false);
  const [selected, setSelected] = useState(null);
  const [modal,    setModal]    = useState(null);
  const [lastScan, setLastScan] = useState(null);
  const [error,    setError]    = useState(null);
  const [tab,      setTab]      = useState("BUY"); // BUY | SELL | ALL

  const [journal, setJournal] = useState([]);
  const capital = 100000;

  useEffect(()=>{ try{const s=localStorage.getItem("ij_j"); if(s)setJournal(JSON.parse(s));}catch{} },[]);
  const saveJ = j=>{ setJournal(j); try{localStorage.setItem("ij_j",JSON.stringify(j));}catch{} };
  const addTrade = s=>{ const t={sym:s.sym,signal:s.signal,score:s.score,entry:s.entry,sl:s.sl,t1:s.t1,time:new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"}),status:"Open"}; saveJ([t,...journal].slice(0,30)); };

  const fetchData = useCallback(async()=>{
    setLoading(true); setError(null);
    try {
      const [sr,nr]=await Promise.all([fetch("/api/stocks"),fetch("/api/nifty")]);
      const sj=await sr.json(), nj=await nr.json();
      if(sj.ok){ setData(sj); setLastScan(new Date().toLocaleTimeString("en-IN",{hour:"2-digit",minute:"2-digit"})); }
      setNifty(nj);
    } catch{ setError("NSE data येऊ शकला नाही — internet check करा आणि पुन्हा Scan दाबा"); }
    finally{ setLoading(false); }
  },[]);

  useEffect(()=>{ fetchData(); },[fetchData]);
  useEffect(()=>{ const id=setInterval(()=>{ const h=new Date().getHours(); if(h>=9&&h<16)fetchData(); },5*60*1000); return()=>clearInterval(id); },[fetchData]);

  const lossLimit=capital*0.02;
  const dailyPnl=journal.reduce((a,j)=>j.status==="Win"?a+1000:j.status==="Loss"?a-500:a,0);
  const botPaused=dailyPnl<-lossLimit;
  const winRate=journal.filter(j=>j.status==="Win").length;
  const now=new Date();
  const isOpen=now.getHours()>=9&&now.getHours()<16&&now.getDay()>0&&now.getDay()<6;

  const buyList  = data?.top5Buy  || [];
  const sellList = data?.top5Sell || [];
  const allList  = data?.allStocks?.slice(0,20) || [];
  const showList = tab==="BUY"?buyList:tab==="SELL"?sellList:allList;

  return (
    <>
      <Head>
        <title>Intraday Scanner — NSE Top 5</title>
        <meta name="viewport" content="width=device-width,initial-scale=1"/>
      </Head>

      {/* Header */}
      <header style={{background:C.surface,borderBottom:`1px solid ${C.border}`,padding:"12px 20px",position:"sticky",top:0,zIndex:40}}>
        <div style={{maxWidth:1100,margin:"0 auto",display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
          <div style={{display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:34,height:34,borderRadius:8,background:C.accentD,border:`1px solid ${C.accent}44`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>📈</div>
            <div>
              <div style={{fontSize:15,fontWeight:700,letterSpacing:-.2}}>Intraday Scanner</div>
              <div style={{fontSize:10,color:isOpen?C.buy:C.muted,display:"flex",alignItems:"center",gap:4}}>
                <span style={{width:5,height:5,borderRadius:"50%",background:isOpen?C.buy:C.muted,display:"inline-block"}}/>
                {isOpen?"Market Open · Real NSE Data":"Market Closed"}
                {data&&<span style={{marginLeft:6,color:C.muted}}>· {data.scanned} stocks scanned</span>}
              </div>
            </div>
            {nifty?.price>0&&(
              <div style={{marginLeft:8,padding:"4px 12px",background:C.card,borderRadius:8,border:`1px solid ${C.border}`}}>
                <span style={{fontSize:11,color:C.muted}}>NIFTY </span>
                <span style={{fontSize:13,fontWeight:600}}>₹{nifty.price?.toLocaleString("en-IN")}</span>
                <span style={{fontSize:11,color:nifty.change>0?C.buy:C.sell,marginLeft:6}}>{nifty.change>0?"+":""}{nifty.change}%</span>
              </div>
            )}
          </div>
          <div style={{display:"flex",gap:8,alignItems:"center",flexWrap:"wrap"}}>
            <button onClick={()=>setModal("checker")} style={{padding:"7px 14px",background:C.accentD,border:`1px solid ${C.accent}44`,color:C.accent,borderRadius:8,fontSize:12,fontWeight:500,cursor:"pointer"}}>✓ Checker</button>
            <button onClick={()=>setModal("risk")} style={{padding:"7px 14px",background:C.surface,border:`1px solid ${C.border}`,color:C.sub,borderRadius:8,fontSize:12,fontWeight:500,cursor:"pointer"}}>⚖ Risk</button>
            <button onClick={fetchData} disabled={loading} style={{padding:"7px 16px",background:loading?C.border:C.accent,border:"none",color:loading?C.muted:"#000",borderRadius:8,fontSize:12,fontWeight:700,cursor:loading?"default":"pointer",transition:"all .2s"}}>
              {loading?"Scanning...":"⟳ Scan Now"}
            </button>
          </div>
        </div>
      </header>

      <main style={{maxWidth:1100,margin:"0 auto",padding:"16px 20px"}}>

        {error&&<div style={{background:C.sellD,border:`1px solid ${C.sell}44`,borderRadius:10,padding:"10px 14px",marginBottom:14,fontSize:13,color:C.sell}}>⚠️ {error}</div>}
        {botPaused&&<div style={{background:C.sellD,border:`1px solid ${C.sell}44`,borderRadius:10,padding:"10px 14px",marginBottom:14}}><div style={{fontSize:13,fontWeight:600,color:C.sell}}>⚠️ Daily Loss Limit Hit — Bot Paused</div><div style={{fontSize:11,color:C.sub,marginTop:2}}>Revenge trading टाळा. उद्या fresh start.</div></div>}

        {/* Metrics */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:16}}>
          {[
            {l:"NIFTY",v:nifty?.price?`₹${nifty.price.toLocaleString("en-IN")}`:"--",c:nifty?.change>0?C.buy:C.sell,sub:nifty?.change?`${nifty.change>0?"+":""}${nifty.change}% आज`:"Loading..."},
            {l:"Scanned",v:data?.scanned||"--",c:C.accent,sub:`${data?.failed||0} failed · ${lastScan||"--"} ला`},
            {l:"Top BUY",v:buyList.length,c:C.buy,sub:`Score avg: ${buyList.length?Math.round(buyList.reduce((a,s)=>a+s.score,0)/buyList.length):0}/18`},
            {l:"Top SELL",v:sellList.length,c:C.sell,sub:`Score avg: ${sellList.length?Math.round(sellList.reduce((a,s)=>a+s.score,0)/sellList.length):0}/18`},
          ].map(m=>(
            <div key={m.l} style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px 16px"}}>
              <div style={{fontSize:10,color:C.muted,textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>{m.l}</div>
              <div style={{fontSize:20,fontWeight:700,color:m.c,marginBottom:2}}>{m.v}</div>
              <div style={{fontSize:10,color:C.muted}}>{m.sub}</div>
            </div>
          ))}
        </div>

        <div style={{display:"grid",gridTemplateColumns:"1fr 280px",gap:16,alignItems:"start"}}>
          <div>
            {/* Tabs */}
            <div style={{display:"flex",gap:0,marginBottom:14,background:C.surface,border:`1px solid ${C.border}`,borderRadius:10,padding:4}}>
              {[
                {k:"BUY",  label:`🟢 Top 5 BUY`,  col:C.buy},
                {k:"SELL", label:`🔴 Top 5 SELL`, col:C.sell},
                {k:"ALL",  label:`📋 All Stocks`,  col:C.accent},
              ].map(t=>(
                <button key={t.k} onClick={()=>setTab(t.k)} style={{flex:1,padding:"8px",borderRadius:7,border:"none",background:tab===t.k?t.col+"22":"transparent",color:tab===t.k?t.col:C.muted,fontSize:12,fontWeight:tab===t.k?700:400,cursor:"pointer",transition:"all .15s"}}>
                  {t.label}
                </button>
              ))}
            </div>

            {/* Section heading */}
            {(tab==="BUY"||tab==="SELL")&&(
              <div style={{background:tab==="BUY"?C.buyD:C.sellD,border:`1px solid ${tab==="BUY"?C.buy:C.sell}33`,borderRadius:10,padding:"10px 14px",marginBottom:12,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div>
                  <div style={{fontSize:13,fontWeight:600,color:tab==="BUY"?C.buy:C.sell}}>
                    {tab==="BUY"?"🏆 Best 5 BUY Setups आज":"🏆 Best 5 SELL Setups आज"}
                  </div>
                  <div style={{fontSize:11,color:C.sub,marginTop:2}}>
                    {data?.scanned||"100"}+ stocks स्कॅन केले → highest score वाले 5 निवडले
                  </div>
                </div>
                {lastScan&&<div style={{fontSize:10,color:C.muted}}>{lastScan} ला scan</div>}
              </div>
            )}

            {/* Loading */}
            {loading&&showList.length===0?(
              <div style={{textAlign:"center",padding:60,color:C.muted}}>
                <div style={{fontSize:32,marginBottom:12,animation:"pulse 1s infinite"}}>📡</div>
                <div style={{fontSize:14,marginBottom:4,color:C.sub}}>{data?.scanned||0}+ stocks स्कॅन होत आहेत...</div>
                <div style={{fontSize:12}}>Yahoo Finance वरून real data येतोय · 20-30 seconds</div>
              </div>
            ):(
              <div style={{display:"flex",flexDirection:"column",gap:8}}>
                {showList.map((s,i)=>(
                  <StockRow key={s.sym} s={s} rank={i+1} onClick={()=>setSelected(s)}/>
                ))}
                {showList.length===0&&!loading&&(
                  <div style={{textAlign:"center",padding:40,color:C.muted,fontSize:13}}>
                    कोणताही signal मिळाला नाही — Scan Now दाबा
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right — Journal + Schedule */}
          <div>
            {/* Schedule */}
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16,marginBottom:10}}>
              <div style={{fontSize:13,fontWeight:600,marginBottom:12}}>⏱ Auto Scan Schedule</div>
              {[{t:"9:15 AM",h:9,m:15,l:"Gap Up/Down"},{t:"9:30 AM",h:9,m:30,l:"ORB Breakout"},{t:"11:00 AM",h:11,m:0,l:"Momentum"},{t:"1:00 PM",h:13,m:0,l:"Mid-session"},{t:"2:30 PM",h:14,m:30,l:"Power Hour"},{t:"3:00 PM",h:15,m:0,l:"Daily Report"}].map(s=>{
                const done=now.getHours()>s.h||(now.getHours()===s.h&&now.getMinutes()>s.m);
                const active=now.getHours()===s.h&&Math.abs(now.getMinutes()-s.m)<15;
                return (
                  <div key={s.t} style={{display:"flex",alignItems:"center",gap:8,padding:"5px 0",borderBottom:`1px solid ${C.border}`}}>
                    <div style={{width:7,height:7,borderRadius:"50%",background:done?C.buy:active?C.warn:C.border,flexShrink:0}}/>
                    <span style={{fontSize:11,color:C.muted,minWidth:52}}>{s.t}</span>
                    <span style={{fontSize:12,color:active?C.warn:done?C.sub:C.muted}}>{s.l}</span>
                    {active&&<span style={{marginLeft:"auto",fontSize:10,color:C.warn}}>Live</span>}
                    {done&&<span style={{marginLeft:"auto",fontSize:10,color:C.buy}}>✓</span>}
                  </div>
                );
              })}
            </div>

            {/* Journal */}
            <div style={{background:C.card,border:`1px solid ${C.border}`,borderRadius:12,padding:16}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
                <span style={{fontSize:13,fontWeight:600}}>📓 Trade Journal</span>
                {journal.length>0&&<button onClick={()=>saveJ([])} style={{fontSize:10,color:C.muted,background:"none",border:`1px solid ${C.border}`,borderRadius:6,padding:"2px 8px",cursor:"pointer"}}>Clear</button>}
              </div>

              {journal.length>0&&(
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:12}}>
                  {[{l:"Win Rate",v:`${journal.length?Math.round((winRate/journal.length)*100):0}%`,c:C.buy},{l:"Trades",v:journal.length,c:C.accent}].map(m=>(
                    <div key={m.l} style={{background:C.surface,borderRadius:8,padding:"8px 10px"}}>
                      <div style={{fontSize:10,color:C.muted,marginBottom:2}}>{m.l}</div>
                      <div style={{fontSize:16,fontWeight:700,color:m.c}}>{m.v}</div>
                    </div>
                  ))}
                </div>
              )}

              {journal.length===0?(
                <div style={{textAlign:"center",padding:"16px 0",fontSize:12,color:C.muted}}>Stock click करा → "Journal मध्ये Add" दाबा</div>
              ):(
                journal.slice(0,5).map((j,i)=>(
                  <div key={i} style={{borderBottom:i<Math.min(journal.length,5)-1?`1px solid ${C.border}`:"none",paddingBottom:i<Math.min(journal.length,5)-1?10:0,marginBottom:i<Math.min(journal.length,5)-1?10:0}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                      <div>
                        <div style={{display:"flex",gap:5,alignItems:"center",marginBottom:2}}>
                          <span style={{fontSize:13,fontWeight:600}}>{j.sym}</span>
                          <Badge sig={j.signal}/>
                        </div>
                        <div style={{fontSize:10,color:C.muted}}>{j.time} · ₹{j.entry}</div>
                      </div>
                      <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:3}}>
                        <span style={{fontSize:11,color:j.status==="Win"?C.buy:j.status==="Loss"?C.sell:C.warn,fontWeight:500}}>{j.status}</span>
                        {j.status==="Open"&&(
                          <div style={{display:"flex",gap:3}}>
                            <button onClick={()=>saveJ(journal.map((x,xi)=>xi===i?{...x,status:"Win"}:x))} style={{fontSize:9,background:C.buyD,border:`1px solid ${C.buy}44`,color:C.buy,borderRadius:4,padding:"2px 5px",cursor:"pointer"}}>Win</button>
                            <button onClick={()=>saveJ(journal.map((x,xi)=>xi===i?{...x,status:"Loss"}:x))} style={{fontSize:9,background:C.sellD,border:`1px solid ${C.sell}44`,color:C.sell,borderRadius:4,padding:"2px 5px",cursor:"pointer"}}>Loss</button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}

              {/* Loss limit meter */}
              <div style={{marginTop:12,paddingTop:12,borderTop:`1px solid ${C.border}`}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:C.muted,marginBottom:4}}>
                  <span>Daily Loss Limit</span>
                  <span>{botPaused?"⚠️ Hit!":"Safe"}</span>
                </div>
                <div style={{height:4,background:C.border,borderRadius:2,overflow:"hidden"}}>
                  <div style={{width:`${Math.min(100,dailyPnl<0?(Math.abs(dailyPnl)/lossLimit)*100:0)}%`,height:"100%",background:botPaused?C.sell:C.buy,borderRadius:2,transition:"width .3s"}}/>
                </div>
                <div style={{fontSize:10,color:C.muted,marginTop:3}}>Limit: ₹{lossLimit.toLocaleString("en-IN")} (2%)</div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {selected&&<StockModal s={selected} onClose={()=>setSelected(null)} onAddJournal={s=>{addTrade(s);}}/>}
      {modal==="checker"&&<ConfirmChecker onClose={()=>setModal(null)}/>}
      {modal==="risk"&&<RiskCalc onClose={()=>setModal(null)}/>}
    </>
  );
}
