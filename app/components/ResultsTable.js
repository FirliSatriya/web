"use client";

const CRITERIA_SHORT = ["Diff", "CC", "Mob", "Util", "Dur", "Off"];

export default function ResultsTable({ results, topN = 10 }) {
  if (!results || results.length === 0) {
    return (
      <div className="empty-state">
        <div className="icon">&#9876;</div>
        <p>Pilih role/lane dan klik <strong>Rekomendasikan</strong> untuk melihat ranking hero</p>
      </div>
    );
  }

  const display = results.slice(0, topN);

  return (
    <div className="results-table-wrapper">
      <table className="results-table">
        <thead>
          <tr>
            <th style={{width: 50}}>Rank</th>
            <th>Hero</th>
            <th style={{width: 100}}>Vi Score</th>
            <th style={{width: 70}}>Vi %</th>
            {CRITERIA_SHORT.map(c => <th key={c} style={{width: 55, textAlign: 'center'}}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {display.map((hero, i) => (
            <tr key={hero.id} className="animate-in" style={{ animationDelay: `${i * 0.05}s` }}>
              <td>
                <span className={`rank-badge ${hero.rank <= 3 ? `rank-${hero.rank}` : 'rank-other'}`}>
                  {hero.rank}
                </span>
              </td>
              <td>
                <div className="hero-name">{hero.name}</div>
                <div className="hero-class-sm">{hero.class}</div>
              </td>
              <td>
                <span className="vi-score">{hero.vi.toFixed(4)}</span>
              </td>
              <td>
                <span style={{ color: hero.rank === 1 ? '#f0b429' : '#8899bb', fontWeight: 600 }}>
                  {hero.viPercent.toFixed(1)}%
                </span>
                <div className="vi-bar-container">
                  <div className="vi-bar" style={{ width: `${hero.viPercent}%` }}></div>
                </div>
              </td>
              {hero.rawScores.map((s, j) => (
                <td key={j} className="criteria-score">
                  {s.toFixed(2)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
