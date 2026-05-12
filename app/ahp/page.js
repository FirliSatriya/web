"use client";
import { useState } from "react";
import spkData from "../data/spk-data.json";
import { CRITERIA_ORDER } from "../lib/saw";

const ROLES = ["JUNGLING", "MID LANE", "EXP LANE", "ROAMING", "GOLD LANE"];

export default function AHPPage() {
  const [selectedRole, setSelectedRole] = useState("JUNGLING");
  const ahp = spkData.ahp;
  const current = ahp[selectedRole];

  return (
    <main className="main-content">
      <div className="page-header">
        <h1>BOBOT AHP</h1>
        <p>Hasil pembobotan kriteria menggunakan Analytical Hierarchy Process dari penilaian expert</p>
      </div>

      <div className="form-group" style={{ maxWidth: 600, margin: '0 auto 2rem' }}>
        <div className="role-selector" style={{ justifyContent: 'center' }}>
          {ROLES.map(r => (
            <button key={r} className={`role-btn ${selectedRole === r ? "active" : ""}`} onClick={() => setSelectedRole(r)}>
              {r}
            </button>
          ))}
        </div>
      </div>

      {current && (
        <>
          <div className="ahp-stats animate-in">
            <div className="ahp-stat">
              <div className="label">Lambda Max</div>
              <div className="value" style={{ color: '#4facfe' }}>{current.lambda_max.toFixed(4)}</div>
            </div>
            <div className="ahp-stat">
              <div className="label">Consistency Index (CI)</div>
              <div className="value" style={{ color: '#a78bfa' }}>{current.ci.toFixed(4)}</div>
            </div>
            <div className="ahp-stat">
              <div className="label">Consistency Ratio (CR)</div>
              <div className={`value ${current.consistent ? 'status-consistent' : 'status-inconsistent'}`}>
                {current.cr.toFixed(4)}
              </div>
            </div>
            <div className="ahp-stat">
              <div className="label">Status</div>
              <div className={`value ${current.consistent ? 'status-consistent' : 'status-inconsistent'}`} style={{ fontSize: '1rem' }}>
                {current.consistent ? "KONSISTEN" : "TIDAK KONSISTEN"}
              </div>
            </div>
          </div>

          <div className="card animate-in" style={{ maxWidth: 700, margin: '0 auto' }}>
            <div className="card-title">&#9878; Bobot Kriteria — {selectedRole}</div>
            <div className="weight-bars">
              {CRITERIA_ORDER.map((c, i) => {
                const w = current.weights[i];
                const pct = (w * 100).toFixed(2);
                const barClass = ["bar-difficulty","bar-cc","bar-mobility","bar-utility","bar-durability","bar-offense"][i];
                return (
                  <div key={c} className="weight-row">
                    <span className="label">{c}</span>
                    <div className="bar-bg">
                      <div className={`bar-fill ${barClass}`} style={{ width: `${Math.min(w * 200, 100)}%` }}>
                        {pct}%
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: '1rem', fontSize: '0.78rem', color: '#556688' }}>
              Threshold CR &le; 0.10 | RI (n=6) = 1.24 | Aggregasi: Geometric Mean dari 3 expert
            </div>
          </div>

          <div className="card animate-in" style={{ maxWidth: 700, margin: '1.5rem auto 0' }}>
            <div className="card-title">&#128202; Tabel Bobot</div>
            <div className="results-table-wrapper">
              <table className="results-table">
                <thead>
                  <tr>
                    <th>Kriteria</th>
                    <th>Tipe</th>
                    <th style={{ textAlign: 'right' }}>Bobot</th>
                    <th style={{ textAlign: 'right' }}>Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  {CRITERIA_ORDER.map((c, i) => (
                    <tr key={c}>
                      <td style={{ fontWeight: 600 }}>{c}</td>
                      <td>
                        <span style={{ fontSize: '0.75rem', padding: '2px 10px', borderRadius: 12,
                          background: c === 'Difficulty' ? 'rgba(79,172,254,0.12)' : 'rgba(16,185,129,0.12)',
                          color: c === 'Difficulty' ? '#4facfe' : '#10b981' }}>
                          {c === 'Difficulty' ? 'Cost' : 'Benefit'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '0.85rem' }}>
                        {current.weights[i].toFixed(6)}
                      </td>
                      <td style={{ textAlign: 'right', fontWeight: 600 }}>
                        {(current.weights[i] * 100).toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                  <tr style={{ borderTop: '2px solid rgba(100,140,255,0.2)' }}>
                    <td style={{ fontWeight: 700 }}>Total</td>
                    <td></td>
                    <td style={{ textAlign: 'right', fontFamily: 'Orbitron', fontWeight: 700, fontSize: '0.85rem' }}>
                      {current.weights.reduce((a, b) => a + b, 0).toFixed(6)}
                    </td>
                    <td style={{ textAlign: 'right', fontWeight: 700 }}>100.00%</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
