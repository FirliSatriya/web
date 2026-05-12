"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import spkData from "../data/spk-data.json";
import { CRITERIA_ORDER } from "../lib/saw";

const ROLES = ["JUNGLING", "MID LANE", "EXP LANE", "ROAMING", "GOLD LANE"];

export default function AdminPage() {
  const router = useRouter();
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState("heroes");
  const [heroes, setHeroes] = useState(spkData.heroes);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [search, setSearch] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const s = localStorage.getItem("spk_admin");
    if (!s) { router.push("/login"); return; }
    setAuthed(true);
    const saved = localStorage.getItem("spk_heroes_custom");
    if (saved) setHeroes(JSON.parse(saved));
  }, [router]);

  const handleLogout = () => { localStorage.removeItem("spk_admin"); router.push("/login"); };

  const saveHeroes = (updated) => {
    setHeroes(updated);
    localStorage.setItem("spk_heroes_custom", JSON.stringify(updated));
    setMsg("Data tersimpan!");
    setTimeout(() => setMsg(""), 2000);
  };

  const startEdit = (hero) => {
    setEditId(hero.id);
    setEditData({ name: hero.name, class: hero.class, roles: hero.roles.join(", "), ...hero.scores });
  };

  const saveEdit = () => {
    const updated = heroes.map(h => {
      if (h.id !== editId) return h;
      const scores = {};
      CRITERIA_ORDER.forEach(c => { scores[c] = parseFloat(editData[c]) || 0; });
      return { ...h, name: editData.name, class: editData.class, roles: editData.roles.split(",").map(r => r.trim().toUpperCase()), scores };
    });
    saveHeroes(updated);
    setEditId(null);
  };

  const filtered = heroes.filter(h => h.name.toLowerCase().includes(search.toLowerCase()));

  if (!authed) return <main className="main-content"><div className="loading-spinner"><div className="spinner"></div></div></main>;

  return (
    <main className="main-content">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"2rem" }}>
        <div>
          <h1 style={{ fontFamily:"Orbitron", fontSize:"1.5rem", fontWeight:800, color:"#f0b429", letterSpacing:2 }}>ADMIN PANEL</h1>
          <p style={{ color:"#556688", fontSize:"0.82rem" }}>Kelola data hero dan parameter SPK</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleLogout}>Logout</button>
      </div>

      {msg && <div style={{ background:"rgba(16,185,129,0.1)", border:"1px solid rgba(16,185,129,0.25)", borderRadius:8, padding:"10px 14px", marginBottom:"1rem", fontSize:"0.82rem", color:"#10b981" }}>{msg}</div>}

      {/* Tabs */}
      <div style={{ display:"flex", gap:6, marginBottom:"1.5rem" }}>
        {[{id:"heroes", label:"Data Hero"}, {id:"ahp", label:"Bobot AHP"}, {id:"stats", label:"Statistik"}].map(t => (
          <button key={t.id} className={`role-btn ${tab===t.id?"active":""}`} onClick={() => setTab(t.id)}>{t.label}</button>
        ))}
      </div>

      {/* Heroes Tab */}
      {tab === "heroes" && (
        <div className="card">
          <div className="card-title">Data Hero ({heroes.length})</div>
          <div style={{ marginBottom:"1rem" }}>
            <input type="search" placeholder="Cari hero..." value={search} onChange={e => setSearch(e.target.value)} style={{ maxWidth:300 }} />
          </div>
          <div className="results-table-wrapper" style={{ maxHeight:"65vh" }}>
            <table className="results-table">
              <thead>
                <tr>
                  <th>ID</th><th>Hero</th><th>Class</th><th>Role</th>
                  {CRITERIA_ORDER.map(c => <th key={c} style={{textAlign:"center", fontSize:"0.65rem"}}>{c.replace("Crowd Control","CC").replace("Difficulty","Diff").replace("Mobility","Mob").replace("Utility","Util").replace("Durability","Dur").replace("Offense","Off")}</th>)}
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {filtered.slice(0, 50).map(h => editId === h.id ? (
                  <tr key={h.id} style={{ background:"rgba(240,180,41,0.05)" }}>
                    <td style={{ fontSize:"0.72rem" }}>{h.id}</td>
                    <td><input type="text" value={editData.name} onChange={e => setEditData({...editData, name:e.target.value})} style={{ width:120, padding:"4px 6px", fontSize:"0.8rem" }} /></td>
                    <td><input type="text" value={editData.class} onChange={e => setEditData({...editData, class:e.target.value})} style={{ width:100, padding:"4px 6px", fontSize:"0.8rem" }} /></td>
                    <td><input type="text" value={editData.roles} onChange={e => setEditData({...editData, roles:e.target.value})} style={{ width:100, padding:"4px 6px", fontSize:"0.8rem" }} /></td>
                    {CRITERIA_ORDER.map(c => (
                      <td key={c}><input type="number" step="0.25" min="0" max="5" value={editData[c]||""} onChange={e => setEditData({...editData, [c]:e.target.value})}
                        style={{ width:50, padding:"4px", fontSize:"0.78rem", textAlign:"center" }} /></td>
                    ))}
                    <td style={{ whiteSpace:"nowrap" }}>
                      <button className="btn btn-sm" style={{ background:"#10b981", color:"#fff", padding:"4px 10px", marginRight:4, border:"none", borderRadius:4, cursor:"pointer", fontSize:"0.7rem" }} onClick={saveEdit}>Simpan</button>
                      <button className="btn btn-sm" style={{ background:"transparent", color:"#ef4444", padding:"4px 10px", border:"1px solid rgba(239,68,68,0.3)", borderRadius:4, cursor:"pointer", fontSize:"0.7rem" }} onClick={() => setEditId(null)}>Batal</button>
                    </td>
                  </tr>
                ) : (
                  <tr key={h.id}>
                    <td style={{ fontFamily:"Orbitron", fontSize:"0.68rem", color:"#556688" }}>{h.id}</td>
                    <td className="hero-name" style={{ fontSize:"0.82rem" }}>{h.name}</td>
                    <td className="hero-class-sm">{h.class}</td>
                    <td className="hero-class-sm">{h.roles.join(", ")}</td>
                    {CRITERIA_ORDER.map(c => <td key={c} className="criteria-score" style={{ fontSize:"0.78rem" }}>{(h.scores[c]||0).toFixed(2)}</td>)}
                    <td>
                      <button className="btn btn-sm" style={{ background:"rgba(79,172,254,0.12)", color:"#4facfe", padding:"4px 12px", border:"1px solid rgba(79,172,254,0.25)", borderRadius:4, cursor:"pointer", fontSize:"0.7rem" }} onClick={() => startEdit(h)}>Edit</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AHP Tab */}
      {tab === "ahp" && (
        <div style={{ display:"grid", gap:"1rem" }}>
          {ROLES.map(role => {
            const a = spkData.ahp[role];
            return (
              <div key={role} className="card">
                <div className="card-title">{role}</div>
                <div style={{ display:"flex", gap:"1.5rem", flexWrap:"wrap", alignItems:"center" }}>
                  <div style={{ fontSize:"0.78rem" }}>
                    <span style={{ color:"#556688" }}>CR: </span>
                    <span style={{ color: a.consistent ? "#10b981" : "#ef4444", fontWeight:700, fontFamily:"Orbitron" }}>{a.cr.toFixed(4)}</span>
                    <span style={{ color: a.consistent ? "#10b981" : "#ef4444", fontSize:"0.72rem", marginLeft:6 }}>
                      {a.consistent ? "Konsisten" : "Tidak Konsisten"}
                    </span>
                  </div>
                  <div style={{ flex:1, display:"flex", gap:8, flexWrap:"wrap" }}>
                    {CRITERIA_ORDER.map((c, i) => (
                      <span key={c} style={{ fontSize:"0.72rem", padding:"4px 10px", borderRadius:12, background:"rgba(100,140,255,0.08)", color:"#8899bb" }}>
                        {c.replace("Crowd Control","CC").replace("Difficulty","Diff").replace("Mobility","Mob").replace("Utility","Util").replace("Durability","Dur").replace("Offense","Off")}: <strong style={{ color:"#e8edf5" }}>{(a.weights[i]*100).toFixed(1)}%</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Stats Tab */}
      {tab === "stats" && (
        <div className="ahp-stats" style={{ gridTemplateColumns:"repeat(auto-fit, minmax(180px, 1fr))" }}>
          <div className="ahp-stat"><div className="label">Total Hero</div><div className="value" style={{ color:"#4facfe" }}>{heroes.length}</div></div>
          {ROLES.map(r => (
            <div key={r} className="ahp-stat">
              <div className="label">{r}</div>
              <div className="value" style={{ color:"#f0b429", fontSize:"1.2rem" }}>{heroes.filter(h => h.roles.includes(r)).length}</div>
            </div>
          ))}
          <div className="ahp-stat"><div className="label">Kriteria</div><div className="value" style={{ color:"#a78bfa" }}>6</div></div>
          <div className="ahp-stat"><div className="label">Expert</div><div className="value" style={{ color:"#10b981" }}>11</div></div>
        </div>
      )}
    </main>
  );
}
