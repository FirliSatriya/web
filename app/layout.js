import "./globals.css";

export const metadata = {
  title: "SPK Draft Pick MLBB — AHP-SAW",
  description: "Sistem Pendukung Keputusan Pemilihan Hero pada Fase Draft Pick Mobile Legends Bang Bang menggunakan metode AHP-SAW",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>
        <nav className="navbar">
          <div className="navbar-inner">
            <a href="/" className="navbar-brand">
              <div className="logo-icon">S</div>
              <span>SPK <span className="accent">MLBB</span></span>
            </a>
            <ul className="navbar-links">
              <li><a href="/">Draft Pick</a></li>
              <li><a href="/ahp">Bobot AHP</a></li>
              <li><a href="/heroes">Data Hero</a></li>
              <li><a href="/login" style={{ color: "#556688" }}>Admin</a></li>
            </ul>
          </div>
        </nav>
        {children}
        <footer className="footer">
          SPK Draft Pick MLBB — AHP-SAW &copy; 2026 | Skripsi
        </footer>
      </body>
    </html>
  );
}
