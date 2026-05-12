"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    setTimeout(() => {
      // Simple hardcoded credentials for thesis demo
      if (username === "admin" && password === "admin123") {
        localStorage.setItem("spk_admin", JSON.stringify({ user: "admin", loginAt: Date.now() }));
        router.push("/admin");
      } else {
        setError("Username atau password salah");
      }
      setLoading(false);
    }, 500);
  };

  return (
    <main className="main-content" style={{ display:"flex", alignItems:"center", justifyContent:"center", minHeight:"80vh" }}>
      <div className="card" style={{ width:"100%", maxWidth:420, padding:"2.5rem" }}>
        <div style={{ textAlign:"center", marginBottom:"2rem" }}>
          <div style={{ width:60, height:60, background:"linear-gradient(135deg,#f0b429,#ffd666)", borderRadius:16, display:"inline-flex", alignItems:"center", justifyContent:"center", fontFamily:"Orbitron", fontWeight:900, fontSize:24, color:"#050a18", marginBottom:12 }}>A</div>
          <h1 style={{ fontFamily:"Orbitron", fontSize:"1.3rem", fontWeight:800, color:"#f0b429", letterSpacing:2 }}>ADMIN LOGIN</h1>
          <p style={{ color:"#556688", fontSize:"0.82rem", marginTop:4 }}>SPK Draft Pick MLBB — AHP-SAW</p>
        </div>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label>Username</label>
            <input type="text" value={username} onChange={e => setUsername(e.target.value)}
              placeholder="Masukkan username" autoFocus required />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)}
              placeholder="Masukkan password" required
              style={{ background:"rgba(10,20,45,0.9)", border:"1px solid rgba(100,140,255,0.15)", color:"#e8edf5", padding:"10px 14px", borderRadius:8, width:"100%", fontSize:"0.9rem", outline:"none" }} />
          </div>

          {error && (
            <div style={{ background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.25)", borderRadius:8, padding:"10px 14px", marginBottom:"1rem", fontSize:"0.82rem", color:"#ef4444" }}>
              {error}
            </div>
          )}

          <button type="submit" className="btn btn-primary" style={{ width:"100%" }} disabled={loading}>
            {loading ? "Memproses..." : "LOGIN"}
          </button>
        </form>

        <div style={{ textAlign:"center", marginTop:"1.5rem", fontSize:"0.72rem", color:"#334" }}>
          Default: admin / admin123
        </div>
      </div>
    </main>
  );
}
