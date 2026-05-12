"use client";
import { useState, useRef, useEffect } from "react";

export default function HeroPicker({ heroes, selected, onSelect, onRemove, label, variant = "default", excludeIds = [] }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = heroes.filter(h =>
    !selected.includes(h.id) &&
    !excludeIds.includes(h.id) &&
    h.name.toLowerCase().includes(query.toLowerCase())
  ).slice(0, 15);

  return (
    <div className="form-group">
      <label>{label}</label>
      <div className="hero-picker" ref={ref}>
        <input
          className="hero-picker-input"
          type="text"
          placeholder="Cari hero..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
        />
        {open && query.length > 0 && filtered.length > 0 && (
          <div className="hero-picker-dropdown">
            {filtered.map(h => (
              <div key={h.id} className="hero-picker-item" onClick={() => {
                onSelect(h.id);
                setQuery("");
                setOpen(false);
              }}>
                <span>{h.name}</span>
                <span className="hero-class">{h.class}</span>
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="hero-tags">
        {selected.map(id => {
          const hero = heroes.find(h => h.id === id);
          return hero ? (
            <span key={id} className={`hero-tag ${variant === "ban" ? "banned" : ""}`}>
              {hero.name}
              <button onClick={() => onRemove(id)}>&times;</button>
            </span>
          ) : null;
        })}
      </div>
    </div>
  );
}
