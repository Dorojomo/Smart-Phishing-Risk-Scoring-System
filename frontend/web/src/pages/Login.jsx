import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import client from "../client";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await client.post("/api/auth/login", { email, password });
      login(data);
      navigate("/analiz");
    } catch (err) {
      setError("Giriş başarısız. Lütfen bilgilerinizi kontrol edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "var(--bg-base)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "60px 16px",
      position: "relative",
    }}>

      <style>{`
        .auth-card { padding: 48px; }
        .auth-title { font-size: 40px; }
        @media (max-width: 600px) {
          .auth-card { padding: 24px !important; }
          .auth-title { font-size: 32px !important; }
        }
      `}</style>

      <div style={{
        width: "100%",
        maxWidth: "480px",
        animation: "fadeUp 0.3s ease-out both",
        position: "relative",
        zIndex: 1,
      }}>
        {/* Header */}
        <div style={{ marginBottom: "32px" }}>
          <div style={{
            display: "inline-flex", alignItems: "center", justifyContent: "center",
            width: "56px", height: "56px", background: "var(--bg-input)", border: "2px solid var(--accent)",
            marginBottom: "20px", color: "var(--accent)", boxShadow: "4px 4px 0px var(--accent)",
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="square">
              <rect x="3" y="11" width="18" height="11" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
            </svg>
          </div>
          <h1 className="auth-title" style={{ fontFamily: "var(--font-display)", fontWeight: "800", color: "var(--text-primary)", margin: "0 0 8px", textTransform: "uppercase" }}>Giriş Yap</h1>
          <p style={{ fontFamily: "var(--font-mono)", fontSize: "14px", color: "var(--text-secondary)", margin: 0 }}>
            > netfilter hesabınızla devam edin
          </p>
        </div>

        {/* Card */}
        <div className="auth-card" style={{ background: "var(--bg-card)", border: "2px solid var(--border)", boxShadow: "6px 6px 0px var(--border)" }}>
          {error && (
            <div style={{
              background: "rgba(255,0,60,0.1)", border: "2px solid var(--danger)", padding: "16px 20px",
              marginBottom: "24px", display: "flex", alignItems: "center", gap: "16px",
            }}>
              <div style={{ width: "12px", height: "12px", background: "var(--danger)", flexShrink: 0 }} />
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--danger)", fontWeight: "700", lineHeight: 1.4 }}>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
            <div>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "13px", fontWeight: "700", color: "var(--text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                E-POSTA
              </label>
              <input
                type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="ornek@netfilter.tech" required
                style={{
                  width: "100%", background: "var(--bg-input)", border: "2px solid var(--border)",
                  padding: "16px 20px", fontFamily: "var(--font-mono)", fontSize: "15px",
                  color: "var(--text-primary)", transition: "all 0.1s", boxSizing: "border-box",
                }}
                onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "4px 4px 0px var(--accent)"; }}
                onBlur={e => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
              />
            </div>

            <div>
              <label style={{ fontFamily: "var(--font-mono)", fontSize: "13px", fontWeight: "700", color: "var(--text-secondary)", letterSpacing: "0.05em", textTransform: "uppercase", display: "flex", alignItems: "center", gap: "8px", marginBottom: "10px" }}>
                ŞİFRE
              </label>
              <input
                type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required
                style={{
                  width: "100%", background: "var(--bg-input)", border: "2px solid var(--border)",
                  padding: "16px 20px", fontFamily: "var(--font-mono)", fontSize: "15px",
                  color: "var(--text-primary)", transition: "all 0.1s", boxSizing: "border-box",
                }}
                onFocus={e => { e.target.style.borderColor = "var(--accent)"; e.target.style.boxShadow = "4px 4px 0px var(--accent)"; }}
                onBlur={e => { e.target.style.borderColor = "var(--border)"; e.target.style.boxShadow = "none"; }}
              />
            </div>

            <button
              type="submit" disabled={loading}
              style={{
                width: "100%", padding: "18px",
                background: loading ? "var(--border)" : "var(--accent)", border: loading ? "2px solid var(--border)" : "2px solid var(--accent)",
                cursor: loading ? "not-allowed" : "pointer", fontFamily: "var(--font-mono)", fontWeight: "700",
                fontSize: "15px", letterSpacing: "0.05em", color: loading ? "var(--text-muted)" : "#000",
                textTransform: "uppercase", boxShadow: loading ? "none" : "6px 6px 0px var(--border)", transition: "all 0.1s", marginTop: "8px",
              }}
              onMouseDown={e => { if (!loading) { e.currentTarget.style.transform = "translate(6px, 6px)"; e.currentTarget.style.boxShadow = "0px 0px 0px var(--border)"; }}}
              onMouseUp={e => { if (!loading) { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}}
              onMouseLeave={e => { if (!loading) { e.currentTarget.style.transform = "translate(0px, 0px)"; e.currentTarget.style.boxShadow = "6px 6px 0px var(--border)"; }}}
            >
              {loading ? "Giriş yapılıyor…" : "Giriş Yap _"}
            </button>
          </form>

          <div style={{ display: "flex", alignItems: "center", gap: "16px", margin: "28px 0" }}>
            <div style={{ flex: 1, height: "2px", background: "var(--border)" }} />
            <span style={{ fontFamily: "var(--font-mono)", fontSize: "12px", color: "var(--text-muted)", letterSpacing: "0.15em", fontWeight: "700" }}>VEYA</span>
            <div style={{ flex: 1, height: "2px", background: "var(--border)" }} />
          </div>

          <p style={{ fontFamily: "var(--font-mono)", fontSize: "13px", color: "var(--text-secondary)", textAlign: "center", margin: 0 }}>
            Hesabın yok mu?{" "}
            <Link to="/register" style={{ color: "var(--text-primary)", textDecoration: "none", fontWeight: "700", borderBottom: "2px solid var(--accent)", paddingBottom: "2px", marginLeft: "8px" }}
              onMouseEnter={e => { e.target.style.background = "var(--accent)"; e.target.style.color = "#000"; }}
              onMouseLeave={e => { e.target.style.background = "transparent"; e.target.style.color = "var(--text-primary)"; }}
            >ÜYE OL</Link>
          </p>
        </div>
      </div>
    </main>
  );
};

export default Login;
