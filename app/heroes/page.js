"use client";
import { useState, useMemo } from "react";
import spkData from "../data/spk-data.json";
import { CRITERIA_ORDER } from "../lib/saw";

export default function HeroesPage() {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const heroes = spkData.heroes;

  const ROLES = ["JUNGLING", "MID LANE", "EXP LANE", "ROAMING", "GOLD LANE"];

  const filtered = useMemo(() => {
    return heroes.filter(h => {
      if (search && !h.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (roleFilter && !h.roles.includes(roleFilter)) return false;
      return true;
    });
  }, [heroes, search, roleFilter]);

  return (
    <main className="main-content">
      <div className="page-header">
        <h1>DATA HERO</h1>
        <p>Database {heroes.length} hero Mobile Legends beserta skor 6 kriteria utama</p>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'end' }}>
          <div className="form-group" style={{ flex: 1, minWidth: 200, marginBottom: 0 }}>
            <label>Cari Hero</label>
            <input type="search" placeholder="Ketik nama hero..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Filter Role</label>
            <div className="role-selector">
              <button className={`role-btn btn-sm ${roleFilter === "" ? "active" : ""}`} onClick={() => setRoleFilter("")}>Semua</button>
              {ROLES.map(r => (
                <button key={r} className={`role-btn btn-sm ${roleFilter === r ? "active" : ""}`} onClick={() => setRoleFilter(r)}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-title">
          &#128100; Daftar Hero
          <span style={{ fontFamily: 'Inter', fontWeight: 400, fontSize: '0.75rem', color: '#8899bb', marginLeft: 'auto' }}>
            {filtered.length} hero
          </span>
        </div>
        <div className="results-table-wrapper" style={{ maxHeight: '70vh' }}>
          <table className="results-table">
            <thead>
              <tr>
                <th style={{width: 60}}>ID</th>
                <th>Hero</th>
                <th>Class</th>
                <th>Role</th>
                {CRITERIA_ORDER.map(c => (
                  <th key={c} style={{width: 55, textAlign:'center'}}>{c.replace("Crowd Control","CC").replace("Difficulty","Diff").replace("Mobility","Mob").replace("Utility","Util").replace("Durability","Dur").replace("Offense","Off")}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((h, i) => (
                <tr key={h.id} className="animate-in" style={{ animationDelay: `${Math.min(i * 0.02, 0.5)}s` }}>
                  <td style={{ fontFamily: 'Orbitron', fontSize: '0.72rem', color: '#556688' }}>{h.id}</td>
                  <td className="hero-name">{h.name}</td>
                  <td><span className="hero-class-sm">{h.class}</span></td>
                  <td><span className="hero-class-sm">{h.roles.join(", ")}</span></td>
                  {CRITERIA_ORDER.map(c => (
                    <td key={c} className="criteria-score">{(h.scores[c] || 0).toFixed(2)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
