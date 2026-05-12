"use client";
import { useState, useEffect, useMemo, useCallback } from "react";
import spkData from "./data/spk-data.json";
import { calculateSAW, CRITERIA_ORDER } from "./lib/saw";

const ROLES = ["JUNGLING", "MID LANE", "EXP LANE", "ROAMING", "GOLD LANE"];
const TIMER_SECONDS = 30;

// MLBB Draft Pick sequence: blue = our team, red = enemy
const DRAFT_SEQ = [
  // Ban Phase 1
  { phase:"ban", team:"blue", label:"BAN 1" },
  { phase:"ban", team:"red",  label:"BAN 1" },
  { phase:"ban", team:"blue", label:"BAN 2" },
  { phase:"ban", team:"red",  label:"BAN 2" },
  { phase:"ban", team:"blue", label:"BAN 3" },
  { phase:"ban", team:"red",  label:"BAN 3" },
  // Pick Phase 1
  { phase:"pick", team:"blue", label:"PICK 1" },
  { phase:"pick", team:"red",  label:"PICK 1" },
  { phase:"pick", team:"red",  label:"PICK 2" },
  { phase:"pick", team:"blue", label:"PICK 2" },
  { phase:"pick", team:"blue", label:"PICK 3" },
  { phase:"pick", team:"red",  label:"PICK 3" },
  // Ban Phase 2
  { phase:"ban", team:"red",  label:"BAN 4" },
  { phase:"ban", team:"blue", label:"BAN 4" },
  { phase:"ban", team:"red",  label:"BAN 5" },
  { phase:"ban", team:"blue", label:"BAN 5" },
  // Pick Phase 2
  { phase:"pick", team:"red",  label:"PICK 4" },
  { phase:"pick", team:"blue", label:"PICK 4" },
  { phase:"pick", team:"blue", label:"PICK 5" },
  { phase:"pick", team:"red",  label:"PICK 5" },
];

export default function DraftPick() {
  const [step, setStep] = useState(0);
  const [blueBans, setBlueBans] = useState([]);
  const [redBans, setRedBans] = useState([]);
  const [bluePicks, setBluePicks] = useState([]);
  const [redPicks, setRedPicks] = useState([]);
  const [timer, setTimer] = useState(TIMER_SECONDS);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [scenario, setScenario] = useState("default");

  const heroes = spkData.heroes;
  const ahp = spkData.ahp;
  const current = step < DRAFT_SEQ.length ? DRAFT_SEQ[step] : null;
  const allBans = [...blueBans, ...redBans];
  const allPicks = [...bluePicks, ...redPicks];
  const allUsed = [...allBans, ...allPicks];

  // Timer
  useEffect(() => {
    if (!started || finished || !current) return;
    if (timer <= 0) return;
    const t = setTimeout(() => setTimer(prev => prev - 1), 1000);
    return () => clearTimeout(t);
  }, [timer, started, finished, current]);

  // Filter heroes
  const available = useMemo(() => {
    return heroes.filter(h => !allUsed.includes(h.id) && h.name.toLowerCase().includes(search.toLowerCase()));
  }, [heroes, allUsed, search]);

  // Recommendations for all roles
  const recommendations = useMemo(() => {
    if (!current || current.phase !== "pick" || current.team !== "blue") return {};
    const result = {};
    ROLES.forEach(role => {
      const w = ahp[role]?.weights || Array(6).fill(1/6);
      const res = calculateSAW(heroes, w, allBans, [...redPicks, ...bluePicks], role, scenario);
      result[role] = res.slice(0, 5);
    });
    return result;
  }, [current, heroes, ahp, allBans, redPicks, bluePicks, scenario]);

  const confirmHero = useCallback((heroId) => {
    if (!current || finished) return;
    if (current.phase === "ban") {
      if (current.team === "blue") setBlueBans(p => [...p, heroId]);
      else setRedBans(p => [...p, heroId]);
    } else {
      if (current.team === "blue") setBluePicks(p => [...p, heroId]);
      else setRedPicks(p => [...p, heroId]);
    }
    setSearch("");
    setSelectedRole("");
    if (step + 1 >= DRAFT_SEQ.length) setFinished(true);
    else { setStep(s => s + 1); setTimer(TIMER_SECONDS); }
  }, [current, finished, step]);

  const resetDraft = () => {
    setStep(0); setBlueBans([]); setRedBans([]); setBluePicks([]); setRedPicks([]);
    setTimer(TIMER_SECONDS); setStarted(false); setFinished(false); setSearch(""); setSelectedRole("");
  };

  const getHero = (id) => heroes.find(h => h.id === id);
  const timerPct = (timer / TIMER_SECONDS) * 100;
  const timerColor = timer > 15 ? "#10b981" : timer > 5 ? "#f0b429" : "#ef4444";

  // Start screen
  if (!started) {
    return (
      <main className="main-content" style={{ textAlign:"center", paddingTop:"8vh" }}>
        <h1 style={{ fontFamily:"Orbitron", fontSize:"2.5rem", background:"linear-gradient(135deg,#f0b429,#ffd666)", WebkitBackgroundClip:"text", WebkitTextFillColor:"transparent", marginBottom:"0.5rem" }}>
          DRAFT PICK
        </h1>
        <p style={{ color:"#8899bb", fontSize:"1.1rem", marginBottom:"2.5rem" }}>
          Simulasi Draft Pick MLBB dengan rekomendasi AHP-SAW
        </p>
        <div style={{ display:"flex", gap:"1rem", justifyContent:"center", flexWrap:"wrap", marginBottom:"2rem" }}>
          {["default","safe","aggressive"].map(s => (
            <button key={s} className={`scenario-btn ${scenario===s?"active":""}`}
              onClick={() => setScenario(s)} style={{ padding:"12px 24px", fontSize:"0.85rem" }}>
              {s === "default" ? "Default" : s === "safe" ? "Prioritas Aman" : "Prioritas Agresif"}
            </button>
          ))}
        </div>
        <button className="btn btn-primary" style={{ fontSize:"1rem", padding:"16px 48px" }}
          onClick={() => setStarted(true)}>
          MULAI DRAFT
        </button>
      </main>
    );
  }

  // Finished screen
  if (finished) {
    return (
      <main className="main-content">
        <h1 style={{ fontFamily:"Orbitron", textAlign:"center", fontSize:"1.8rem", color:"#f0b429", marginBottom:"2rem" }}>DRAFT SELESAI</h1>
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"2rem", maxWidth:900, margin:"0 auto" }}>
          <div className="card">
            <div className="card-title" style={{ color:"#4facfe" }}>TIM KITA</div>
            {bluePicks.map((id, i) => { const h = getHero(id); return h ? (
              <div key={id} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid rgba(100,140,255,0.08)" }}>
                <span style={{ fontWeight:700 }}>{h.name}</span><span style={{ color:"#556688", fontSize:"0.8rem" }}>{h.class}</span>
              </div>
            ) : null; })}
          </div>
          <div className="card">
            <div className="card-title" style={{ color:"#ef4444" }}>TIM MUSUH</div>
            {redPicks.map((id, i) => { const h = getHero(id); return h ? (
              <div key={id} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:"1px solid rgba(100,140,255,0.08)" }}>
                <span style={{ fontWeight:700 }}>{h.name}</span><span style={{ color:"#556688", fontSize:"0.8rem" }}>{h.class}</span>
              </div>
            ) : null; })}
          </div>
        </div>
        <div style={{ textAlign:"center", marginTop:"2rem" }}>
          <button className="btn btn-primary" onClick={resetDraft}>DRAFT ULANG</button>
        </div>
      </main>
    );
  }

  const isOurTurn = current?.team === "blue";
  const isPick = current?.phase === "pick";

  return (
    <main className="main-content" style={{ padding:"1rem 2rem" }}>
      {/* Timer Bar */}
      <div style={{ position:"relative", marginBottom:"1rem" }}>
        <div style={{ height:6, background:"rgba(100,140,255,0.1)", borderRadius:3, overflow:"hidden" }}>
          <div style={{ height:"100%", width:`${timerPct}%`, background:timerColor, borderRadius:3, transition:"width 1s linear" }} />
        </div>
        <div style={{ display:"flex", justifyContent:"space-between", marginTop:6, fontSize:"0.8rem" }}>
          <span style={{ color: isOurTurn ? "#4facfe" : "#ef4444", fontWeight:700, fontFamily:"Orbitron" }}>
            {isOurTurn ? "TIM KITA" : "MUSUH"} — {current?.phase?.toUpperCase()} {current?.label?.split(" ")[1]}
          </span>
          <span style={{ fontFamily:"Orbitron", fontWeight:700, color:timerColor, fontSize:"1.1rem" }}>{timer}s</span>
        </div>
      </div>

      {/* Draft Board */}
      <div style={{ display:"grid", gridTemplateColumns:"200px 1fr 200px", gap:"1rem", marginBottom:"1rem" }}>
        {/* Blue Team */}
        <div className="card" style={{ padding:"1rem" }}>
          <div style={{ fontSize:"0.7rem", fontFamily:"Orbitron", fontWeight:700, color:"#4facfe", letterSpacing:1, marginBottom:8 }}>TIM KITA</div>
          <div style={{ fontSize:"0.65rem", color:"#ef4444", fontWeight:600, marginBottom:4 }}>BANS</div>
          <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:10 }}>
            {Array(5).fill(0).map((_, i) => {
              const h = blueBans[i] ? getHero(blueBans[i]) : null;
              return <div key={i} style={{ width:34, height:34, borderRadius:6, background: h ? "rgba(239,68,68,0.2)" : "rgba(100,140,255,0.06)", border: h ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(100,140,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.55rem", color:"#ef4444", fontWeight:600 }}>
                {h ? h.name.slice(0,3) : ""}
              </div>;
            })}
          </div>
          <div style={{ fontSize:"0.65rem", color:"#4facfe", fontWeight:600, marginBottom:4 }}>PICKS</div>
          {Array(5).fill(0).map((_, i) => {
            const h = bluePicks[i] ? getHero(bluePicks[i]) : null;
            return <div key={i} style={{ padding:"6px 8px", marginBottom:3, borderRadius:6, background: h ? "rgba(79,172,254,0.12)" : "rgba(100,140,255,0.04)", border: h ? "1px solid rgba(79,172,254,0.25)" : "1px solid rgba(100,140,255,0.08)", fontSize:"0.75rem", fontWeight: h ? 700 : 400, color: h ? "#4facfe" : "#334" }}>
              {h ? h.name : `Pick ${i+1}`}
            </div>;
          })}
        </div>

        {/* Center: Hero Selection */}
        <div>
          <div style={{ marginBottom:8 }}>
            <input type="search" placeholder="Cari hero..." value={search} onChange={e => setSearch(e.target.value)}
              style={{ width:"100%", padding:"10px 14px", background:"rgba(10,20,45,0.9)", border:"1px solid rgba(100,140,255,0.15)", borderRadius:8, color:"#e8edf5", fontSize:"0.9rem", outline:"none" }} />
          </div>
          {isPick && isOurTurn && (
            <div style={{ display:"flex", gap:4, marginBottom:8, flexWrap:"wrap" }}>
              <button className={`role-btn btn-sm ${selectedRole===""?"active":""}`} onClick={() => setSelectedRole("")}>Semua</button>
              {ROLES.map(r => <button key={r} className={`role-btn btn-sm ${selectedRole===r?"active":""}`} onClick={() => setSelectedRole(r)}>{r}</button>)}
            </div>
          )}
          <div style={{ maxHeight:"calc(100vh - 320px)", overflowY:"auto", display:"grid", gridTemplateColumns:"repeat(auto-fill, minmax(110px, 1fr))", gap:6 }}>
            {available.filter(h => !selectedRole || h.roles.includes(selectedRole)).slice(0, 60).map(h => (
              <button key={h.id} onClick={() => confirmHero(h.id)}
                style={{ padding:"8px 6px", background:"rgba(15,25,55,0.6)", border:"1px solid rgba(100,140,255,0.1)", borderRadius:8, cursor:"pointer", textAlign:"center", transition:"all 0.2s", color:"#e8edf5" }}
                onMouseOver={e => { e.currentTarget.style.borderColor="rgba(240,180,41,0.5)"; e.currentTarget.style.background="rgba(240,180,41,0.08)"; }}
                onMouseOut={e => { e.currentTarget.style.borderColor="rgba(100,140,255,0.1)"; e.currentTarget.style.background="rgba(15,25,55,0.6)"; }}>
                <div style={{ fontSize:"0.78rem", fontWeight:700 }}>{h.name}</div>
                <div style={{ fontSize:"0.6rem", color:"#556688" }}>{h.class.split(",")[0]}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Red Team */}
        <div className="card" style={{ padding:"1rem" }}>
          <div style={{ fontSize:"0.7rem", fontFamily:"Orbitron", fontWeight:700, color:"#ef4444", letterSpacing:1, marginBottom:8 }}>MUSUH</div>
          <div style={{ fontSize:"0.65rem", color:"#ef4444", fontWeight:600, marginBottom:4 }}>BANS</div>
          <div style={{ display:"flex", gap:4, flexWrap:"wrap", marginBottom:10 }}>
            {Array(5).fill(0).map((_, i) => {
              const h = redBans[i] ? getHero(redBans[i]) : null;
              return <div key={i} style={{ width:34, height:34, borderRadius:6, background: h ? "rgba(239,68,68,0.2)" : "rgba(100,140,255,0.06)", border: h ? "1px solid rgba(239,68,68,0.3)" : "1px solid rgba(100,140,255,0.1)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:"0.55rem", color:"#ef4444", fontWeight:600 }}>
                {h ? h.name.slice(0,3) : ""}
              </div>;
            })}
          </div>
          <div style={{ fontSize:"0.65rem", color:"#ef4444", fontWeight:600, marginBottom:4 }}>PICKS</div>
          {Array(5).fill(0).map((_, i) => {
            const h = redPicks[i] ? getHero(redPicks[i]) : null;
            return <div key={i} style={{ padding:"6px 8px", marginBottom:3, borderRadius:6, background: h ? "rgba(239,68,68,0.12)" : "rgba(100,140,255,0.04)", border: h ? "1px solid rgba(239,68,68,0.25)" : "1px solid rgba(100,140,255,0.08)", fontSize:"0.75rem", fontWeight: h ? 700 : 400, color: h ? "#ef4444" : "#334" }}>
              {h ? h.name : `Pick ${i+1}`}
            </div>;
          })}
        </div>
      </div>

      {/* Recommendations (only during our pick turn) */}
      {isPick && isOurTurn && Object.keys(recommendations).length > 0 && (
        <div className="card" style={{ padding:"1rem" }}>
          <div className="card-title" style={{ marginBottom:8, fontSize:"0.75rem" }}>&#9733; REKOMENDASI HERO</div>
          <div style={{ display:"grid", gridTemplateColumns:"repeat(5, 1fr)", gap:8 }}>
            {ROLES.map(role => (
              <div key={role}>
                <div style={{ fontSize:"0.65rem", fontFamily:"Orbitron", fontWeight:700, color:"#f0b429", marginBottom:6, letterSpacing:1 }}>{role}</div>
                {(recommendations[role] || []).map((h, i) => (
                  <div key={h.id} onClick={() => confirmHero(h.id)}
                    style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"5px 8px", marginBottom:3, borderRadius:6, background: i===0 ? "rgba(240,180,41,0.08)" : "transparent", border: i===0 ? "1px solid rgba(240,180,41,0.2)" : "1px solid transparent", cursor:"pointer", transition:"all 0.15s" }}
                    onMouseOver={e => e.currentTarget.style.background="rgba(240,180,41,0.12)"}
                    onMouseOut={e => e.currentTarget.style.background= i===0 ? "rgba(240,180,41,0.08)" : "transparent"}>
                    <span style={{ fontSize:"0.75rem", fontWeight: i===0 ? 700 : 500, color: i===0 ? "#f0b429" : "#8899bb" }}>
                      {i+1}. {h.name}
                    </span>
                    <span style={{ fontSize:"0.65rem", color:"#556688", fontFamily:"Orbitron" }}>{(h.vi*100).toFixed(0)}%</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
